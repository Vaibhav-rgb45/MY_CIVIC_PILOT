import { Shield, ArrowLeft, Lock, Database, Eye, Trash2 } from 'lucide-react';

interface PrivacyNoticeProps {
  onBack: () => void;
}

export default function PrivacyNotice({ onBack }: PrivacyNoticeProps) {
  const sections = [
    {
      icon: Database,
      title: 'What Information We Collect',
      content: [
        'When you register, we collect your email address and display name.',
        'When you use the eligibility checker, the information you enter (age, income, occupation, etc.) is processed in your browser and is not saved to our database.',
        'If you save schemes or set preferences, those are stored in our database linked to your account.',
        'We never ask for or store Aadhaar numbers, bank credentials, OTPs, or medical records.',
      ],
    },
    {
      icon: Eye,
      title: 'Why We Collect It',
      content: [
        'Your email is used for authentication and password recovery.',
        'Your display name personalises your dashboard experience.',
        'Saved schemes let you bookmark government schemes for quick access later.',
        'Preferences (state, language) help us tailor future recommendations.',
      ],
    },
    {
      icon: Lock,
      title: 'How Your Data is Protected',
      content: [
        'Passwords are securely hashed by Supabase Auth. We never see or store your plain-text password.',
        'Row Level Security (RLS) is enforced on all user-specific database tables. Each user can only read and modify their own data.',
        'Service-role credentials are never exposed in frontend code.',
        'Sign-in is handled by Supabase Auth, and your session is cleared when you sign out.',
      ],
    },
    {
      icon: Trash2,
      title: 'Managing and Deleting Your Data',
      content: [
        'You can delete individual saved schemes from your dashboard at any time.',
        'You can update your profile and preferences from the dashboard.',
        'To permanently delete your account and all associated data, sign out and request deletion. Account deletion removes your auth account and cascades to all user-specific records (saved schemes, profile, preferences).',
        'We do not share your personal data with third parties.',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/20 pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Privacy Notice</h1>
              <p className="text-slate-500 text-sm">How Civic Copilot handles your information</p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6">
            <p className="text-sm text-amber-800">
              Civic Copilot is an independent tool, not a government website. We do not process applications or approve benefits. All scheme data is sourced from official government portals for informational purposes.
            </p>
          </div>

          <div className="space-y-8">
            {sections.map(({ icon: Icon, title, content }) => (
              <div key={title}>
                <div className="flex items-center gap-2.5 mb-3">
                  <Icon className="w-5 h-5 text-blue-700" />
                  <h2 className="font-bold text-slate-900 text-lg">{title}</h2>
                </div>
                <ul className="space-y-2 ml-7">
                  {content.map((item, i) => (
                    <li key={i} className="text-sm text-slate-600 leading-relaxed flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-400 leading-relaxed">
              This privacy notice was last updated in October 2026. If you have questions about your data or privacy, please contact us through the published website.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
