import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  Pencil,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  QUERY_CATEGORIES,
  QUERY_PRIORITIES,
  QueryCategory,
  QueryFormInput,
  QueryPriority,
  QueryStatus,
  QueryValidationErrors,
  sanitizeQueryInput,
  validateQueryInput,
  VALIDATION_LIMITS,
} from '../lib/blueprintValidation';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { GoogleMark } from './GoogleMark';

interface SubmittedQuery {
  id: string;
  userId: string;
  authorName: string;
  authorEmail: string;
  organization: string;
  category: QueryCategory;
  priority: QueryPriority;
  subject: string;
  message: string;
  phone: string;
  status: QueryStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

const INITIAL_FORM: QueryFormInput = {
  authorName: '',
  organization: '',
  category: 'Architecture Review',
  priority: 'Standard',
  subject: '',
  message: '',
  phone: '',
};

function formatTimestamp(ts: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(ts.toDate());
  } catch {
    return 'Just now';
  }
}

function StatusDisplay({ status }: { status: QueryStatus }) {
  if (status === 'Resolved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Resolved</span>
      </span>
    );
  }
  if (status === 'In Review') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
        <span>In Review</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Submitted</span>
    </span>
  );
}

function UserAvatar({ photoURL, name }: { photoURL: string | null; name: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  if (!photoURL || imgFailed) {
    return (
      <div className="w-10 h-10 rounded-full bg-blue-700 text-white text-sm font-semibold flex items-center justify-center shrink-0">
        {initials || 'U'}
      </div>
    );
  }

  return (
    <img
      src={photoURL}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
    />
  );
}

export function QueryPortalSection() {
  const {
    user,
    userProfile,
    authReady,
    signingIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
    saveUserDefaults,
  } = useAuth();

  const [form, setForm] = useState<QueryFormInput>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<QueryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [queries, setQueries] = useState<SubmittedQuery[]>([]);
  const [loadingQueries, setLoadingQueries] = useState(false);
  const [editingQueryId, setEditingQueryId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Prefill name, organization, and phone when user profile loads
  useEffect(() => {
    if (!user) {
      setForm(INITIAL_FORM);
      setEditingQueryId(null);
      setConfirmDeleteId(null);
      setFieldErrors({});
      return;
    }

    setForm((prev) => ({
      ...prev,
      authorName: prev.authorName || userProfile?.displayName || user.displayName || '',
      organization: prev.organization || userProfile?.organization || '',
      phone: prev.phone || userProfile?.phone || '',
    }));
  }, [user, userProfile]);

  // Scoped real-time listener for user's own queries
  const uid = user?.uid ?? null;
  const isVerified = Boolean(user?.emailVerified && user?.email);

  useEffect(() => {
    if (!authReady || !uid || !isVerified) {
      setQueries([]);
      setLoadingQueries(false);
      return;
    }

    setLoadingQueries(true);
    const collectionPath = 'queries';
    const scopedQuery = query(
      collection(db, collectionPath),
      where('userId', '==', uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      scopedQuery,
      (snapshot) => {
        const items: SubmittedQuery[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(data.userId || ''),
            authorName: String(data.authorName || ''),
            authorEmail: String(data.authorEmail || ''),
            organization: String(data.organization || ''),
            category: QUERY_CATEGORIES.includes(data.category)
              ? data.category
              : 'Architecture Review',
            priority: QUERY_PRIORITIES.includes(data.priority) ? data.priority : 'Standard',
            subject: String(data.subject || ''),
            message: String(data.message || ''),
            phone: String(data.phone || ''),
            status:
              data.status === 'In Review' || data.status === 'Resolved'
                ? data.status
                : 'Submitted',
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
            updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
          };
        });

        items.sort((a, b) => {
          const aTime = a.createdAt ? a.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
          const bTime = b.createdAt ? b.createdAt.toMillis() : Number.MAX_SAFE_INTEGER;
          return bTime - aTime;
        });

        setQueries(items);
        setLoadingQueries(false);
      },
      (error) => {
        setLoadingQueries(false);
        handleFirestoreError(error, OperationType.LIST, collectionPath);
      }
    );

    return unsubscribe;
  }, [authReady, uid, isVerified]);

  const messageLength = form.message.length;
  const remainingChars = useMemo(
    () => VALIDATION_LIMITS.message.maxLength - messageLength,
    [messageLength]
  );

  const handleFieldChange = <K extends keyof QueryFormInput>(
    field: K,
    value: QueryFormInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in fieldErrors) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitFeedback) {
      setSubmitFeedback(null);
    }
  };

  const startEditing = (item: SubmittedQuery) => {
    setEditingQueryId(item.id);
    setConfirmDeleteId(null);
    setSubmitFeedback(null);
    setFieldErrors({});
    setForm({
      authorName: item.authorName,
      organization: item.organization,
      category: item.category,
      priority: item.priority,
      subject: item.subject,
      message: item.message,
      phone: item.phone,
    });
    document.getElementById('query-form-panel')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setEditingQueryId(null);
    setFieldErrors({});
    setForm({
      authorName: userProfile?.displayName || user?.displayName || '',
      organization: userProfile?.organization || '',
      category: 'Architecture Review',
      priority: 'Standard',
      subject: '',
      message: '',
      phone: userProfile?.phone || '',
    });
  };

  const handleDeleteQuery = async (queryId: string) => {
    if (!user) return;
    setDeletingId(queryId);
    const docPath = `queries/${queryId}`;
    try {
      await deleteDoc(doc(db, 'queries', queryId));
      if (editingQueryId === queryId) {
        cancelEditing();
      }
      setConfirmDeleteId(null);
      setSubmitFeedback({
        type: 'success',
        text: 'Your pending query was withdrawn and removed.',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !user.email || !user.emailVerified) return;

    const clean = sanitizeQueryInput(form);
    const validation = validateQueryInput(clean);

    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      setSubmitFeedback({
        type: 'error',
        text: 'Please review the highlighted fields before submitting.',
      });
      return;
    }

    setSubmitting(true);
    setSubmitFeedback(null);

    try {
      if (editingQueryId) {
        const docPath = `queries/${editingQueryId}`;
        try {
          await updateDoc(doc(db, 'queries', editingQueryId), {
            authorName: clean.authorName,
            organization: clean.organization,
            category: clean.category,
            priority: clean.priority,
            subject: clean.subject,
            message: clean.message,
            phone: clean.phone,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, docPath);
        }

        await saveUserDefaults(clean.organization, clean.phone, clean.authorName);
        setEditingQueryId(null);
        setForm({
          authorName: clean.authorName,
          organization: clean.organization,
          category: 'Architecture Review',
          priority: 'Standard',
          subject: '',
          message: '',
          phone: clean.phone,
        });
        setSubmitFeedback({
          type: 'success',
          text: 'Your submitted query has been updated.',
        });
      } else {
        const collectionPath = 'queries';
        try {
          await addDoc(collection(db, collectionPath), {
            userId: user.uid,
            authorName: clean.authorName,
            authorEmail: user.email,
            organization: clean.organization,
            category: clean.category,
            priority: clean.priority,
            subject: clean.subject,
            message: clean.message,
            phone: clean.phone,
            status: 'Submitted',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, collectionPath);
        }

        await saveUserDefaults(clean.organization, clean.phone, clean.authorName);
        setForm({
          authorName: clean.authorName,
          organization: clean.organization,
          category: 'Architecture Review',
          priority: 'Standard',
          subject: '',
          message: '',
          phone: clean.phone,
        });
        setSubmitFeedback({
          type: 'success',
          text: 'Query received. Your brief is logged and assigned for principal engineering review.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="query" className="py-16 lg:py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-10 lg:mb-12">
          <p className="text-sm font-medium text-blue-700 mb-3">Verified Client Intake</p>
          <h2
            className="font-display font-bold tracking-tight text-slate-900 leading-tight mb-4"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
          >
            Authenticate with Google and submit your query.
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Sign in with your Google account to unlock the query form, bind your verified email
            address, and track every brief you send.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-8 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm text-red-900">{authError}</div>
            </div>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-xs font-semibold text-red-800 hover:underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {!authReady ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-sm text-slate-500">Checking authentication status...</p>
          </div>
        ) : !user ? (
          /* Unauthenticated View: Google Auth Gate + Structured Form Preview */
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 p-8 lg:p-10 bg-slate-900 text-white flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-300 mb-4">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Google Identity Verification</span>
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight mb-4">
                  Sign in with Google to open the query form
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-8">
                  We use Google Authentication via Firebase to verify your identity before saving
                  your inquiry to our encrypted client database.
                </p>

                <ul className="space-y-3 text-sm text-slate-200 mb-8">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-blue-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Pre-fills your verified Google name and contact email</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-blue-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Private history of all queries linked solely to your account</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-blue-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Edit or withdraw pending queries directly in real time</span>
                  </li>
                </ul>
              </div>

              <div>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={signingIn}
                  className="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 disabled:opacity-60 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <GoogleMark className="w-4 h-4" />
                  <span>{signingIn ? 'Connecting to Google...' : 'Sign in with Google'}</span>
                </button>
                <p className="text-xs text-slate-400 mt-3 text-center">
                  Opens a secure Google verification popup.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 p-8 lg:p-10 relative">
              <div className="flex items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
                <div>
                  <h4 className="font-display text-lg font-bold text-slate-900">
                    Project & Technical Query Form
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Authenticate on the left to activate form inputs.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Locked until sign-in</span>
                </span>
              </div>

              <div className="space-y-5 opacity-55 pointer-events-none select-none" aria-hidden="true">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <div className="text-xs font-semibold text-slate-700 mb-1.5">Full Name</div>
                    <div className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 flex items-center text-sm text-slate-400">
                      Populated from Google profile
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-700 mb-1.5">Verified Email</div>
                    <div className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 flex items-center text-sm text-slate-400">
                      name@company.com
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <div className="text-xs font-semibold text-slate-700 mb-1.5">Organization</div>
                    <div className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 flex items-center text-sm text-slate-400">
                      Your company or team name
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-700 mb-1.5">Topic Category</div>
                    <div className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 flex items-center text-sm text-slate-400">
                      Architecture Review
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-1.5">Subject</div>
                  <div className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 flex items-center text-sm text-slate-400">
                    Concise summary of your inquiry
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-1.5">
                    Detailed Query Brief
                  </div>
                  <div className="h-28 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-400">
                    Describe system architecture, timeline, and key questions...
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : !user.emailVerified ? (
          <div className="bg-white border border-amber-200 rounded-2xl p-8">
            <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
              Email verification required
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Your authenticated account does not have a verified email address. Please sign in with
              a verified Google account to submit queries.
            </p>
            <button
              type="button"
              onClick={signOutUser}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              Sign out and switch account
            </button>
          </div>
        ) : (
          /* Authenticated View: Verified Query Form + Real-Time Submitted Queries */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Column */}
            <div
              id="query-form-panel"
              className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
            >
              {/* Verified Profile Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
                <div className="flex items-center gap-3.5 min-w-0">
                  <UserAvatar
                    photoURL={user.photoURL}
                    name={user.displayName || user.email || 'Client'}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {user.displayName || 'Authenticated Client'}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span className="truncate">{user.email}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Google Verified</span>
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={signOutUser}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  Switch account
                </button>
              </div>

              {submitFeedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mb-6 rounded-xl p-4 border flex items-start gap-3 text-sm ${
                    submitFeedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  {submitFeedback.type === 'success' ? (
                    <CheckCircle2
                      className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <span>{submitFeedback.text}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 mb-6">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {editingQueryId ? 'Edit Pending Query' : 'Submit a New Query'}
                </h3>
                {editingQueryId && (
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="query-author-name"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="query-author-name"
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.authorName.maxLength}
                      value={form.authorName}
                      onChange={(e) => handleFieldChange('authorName', e.target.value)}
                      placeholder="Your full name"
                      aria-describedby={fieldErrors.authorName ? 'err-author-name' : undefined}
                      className={`w-full h-11 px-3.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                        fieldErrors.authorName ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                    {fieldErrors.authorName && (
                      <p id="err-author-name" className="text-xs text-red-700 mt-1.5">
                        {fieldErrors.authorName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="query-verified-email"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      Verified Email
                    </label>
                    <input
                      id="query-verified-email"
                      type="email"
                      readOnly
                      value={user.email || ''}
                      className="w-full h-11 px-3.5 text-sm text-slate-600 bg-slate-100 border border-slate-200 rounded-lg cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="query-organization"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      Organization / Company
                    </label>
                    <input
                      id="query-organization"
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.organization.maxLength}
                      value={form.organization}
                      onChange={(e) => handleFieldChange('organization', e.target.value)}
                      placeholder="e.g., Northbridge Systems"
                      aria-describedby={fieldErrors.organization ? 'err-organization' : undefined}
                      className={`w-full h-11 px-3.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                        fieldErrors.organization ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                    {fieldErrors.organization && (
                      <p id="err-organization" className="text-xs text-red-700 mt-1.5">
                        {fieldErrors.organization}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="query-phone"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      Phone Number (Optional)
                    </label>
                    <input
                      id="query-phone"
                      type="tel"
                      maxLength={VALIDATION_LIMITS.phone.maxLength}
                      value={form.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder="+1 (415) 555-0148"
                      aria-describedby={fieldErrors.phone ? 'err-phone' : undefined}
                      className={`w-full h-11 px-3.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                        fieldErrors.phone ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p id="err-phone" className="text-xs text-red-700 mt-1.5">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-800 mb-2">
                    Query Topic
                  </span>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Query Topic">
                    {QUERY_CATEGORIES.map((category) => {
                      const active = form.category === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => handleFieldChange('category', category)}
                          className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-800 mb-2">
                    Response Priority
                  </span>
                  <div
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
                    role="group"
                    aria-label="Response Priority"
                  >
                    {QUERY_PRIORITIES.map((priority) => {
                      const active = form.priority === priority;
                      return (
                        <button
                          key={priority}
                          type="button"
                          onClick={() => handleFieldChange('priority', priority)}
                          className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                            active
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {priority}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="query-subject"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="query-subject"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.subject.maxLength}
                    value={form.subject}
                    onChange={(e) => handleFieldChange('subject', e.target.value)}
                    placeholder="e.g., Multi-region Firestore migration and rule audit"
                    aria-describedby={fieldErrors.subject ? 'err-subject' : undefined}
                    className={`w-full h-11 px-3.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                      fieldErrors.subject ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.subject && (
                    <p id="err-subject" className="text-xs text-red-700 mt-1.5">
                      {fieldErrors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="query-message"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      Detailed Query Brief
                    </label>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {remainingChars} chars left
                    </span>
                  </div>
                  <textarea
                    id="query-message"
                    required
                    rows={5}
                    maxLength={VALIDATION_LIMITS.message.maxLength}
                    value={form.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    placeholder="Outline your current architecture, specific questions, target timeline, and scale requirements (minimum 20 characters)."
                    aria-describedby={fieldErrors.message ? 'err-message' : undefined}
                    className={`w-full p-3.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-700 resize-y ${
                      fieldErrors.message ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p id="err-message" className="text-xs text-red-700 mt-1.5">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-slate-500">
                    Stored privately under your verified Google UID.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {submitting
                        ? 'Saving...'
                        : editingQueryId
                          ? 'Update Query'
                          : 'Submit Query'}
                    </span>
                  </button>
                </div>
              </form>
            </div>

            {/* Submitted Queries History Column */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
              <div className="flex items-baseline justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Your Submitted Queries
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Synced live for {user.email}
                  </p>
                </div>
                <span className="font-mono text-sm font-medium text-slate-600 tabular-nums shrink-0">
                  {queries.length} total
                </span>
              </div>

              {loadingQueries ? (
                <div className="space-y-4">
                  <div className="h-24 rounded-xl bg-slate-100 animate-pulse" />
                  <div className="h-24 rounded-xl bg-slate-100 animate-pulse" />
                </div>
              ) : queries.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl px-6">
                  <p className="text-sm font-medium text-slate-900 mb-1">
                    No queries submitted yet
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Complete the form to send your first architectural or project inquiry. It will
                    appear here immediately.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {queries.map((item) => {
                    const isEditable = item.status === 'Submitted';
                    const isBeingDeleted = confirmDeleteId === item.id;

                    return (
                      <article key={item.id} className="py-5 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                            {item.subject}
                          </h4>
                          <div className="shrink-0">
                            <StatusDisplay status={item.status} />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-2.5">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.priority}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.organization}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatTimestamp(item.createdAt)}</span>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-3">
                          {item.message}
                        </p>

                        {isEditable && (
                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            <button
                              type="button"
                              onClick={() => startEditing(item)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>

                            {!isBeingDeleted ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Withdraw</span>
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-3">
                                <button
                                  type="button"
                                  disabled={deletingId === item.id}
                                  onClick={() => handleDeleteQuery(item.id)}
                                  className="text-xs font-semibold text-red-700 hover:underline cursor-pointer disabled:opacity-60"
                                >
                                  {deletingId === item.id ? 'Removing...' : 'Confirm withdraw'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
