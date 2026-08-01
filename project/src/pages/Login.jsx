import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import InputField from '@/components/common/InputField';
import Button from '@/components/common/Button';
import { loginSchema } from '@/utils/validation';
import { useAuth } from '@/context/AuthContext';
import { DEMO_CREDENTIALS, APP_NAME } from '@/utils/constants';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register, handleSubmit, formState: { errors }, setError,
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (err) {
      setError('root', { message: err?.message || 'Login failed' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-secondary-900 lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-secondary-800 p-12 lg:flex">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">{APP_NAME}</span>
          </div>
        </div>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight text-white">
            Manage your college,<br />end to end.
          </h2>
          <p className="mt-4 max-w-md text-primary-100">
            Students, teachers, attendance, fees and departments — all in one
            modern, responsive dashboard built for Indian colleges.
          </p>
          <div className="mt-8 flex gap-6">
            {['Students', 'Attendance', 'Fees', 'Departments'].map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm text-primary-100">
                <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
                {f}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-primary-200/80">© {new Date().getFullYear()} {APP_NAME}. Built for evaluation.</p>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center bg-secondary-50 px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-secondary-800">{APP_NAME}</h1>
          </div>

          <div className="card p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-secondary-800">Welcome back</h2>
            <p className="mt-1 text-sm text-secondary-500">
              Sign in to your admin account to continue.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <InputField
                label="Email address"
                name="email"
                type="email"
                icon={Mail}
                placeholder="admin@edumanage.in"
                error={errors.email?.message}
                {...register('email')}
              />
              <div className="relative">
                <InputField
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  icon={Lock}
                  placeholder="••••••••"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-[38px] text-secondary-400 transition hover:text-secondary-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {errors.root && (
                <div className="rounded-lg bg-danger-50 px-3 py-2 text-sm font-medium text-danger-700">
                  {errors.root.message}
                </div>
              )}

              <Button type="submit" loading={submitting} className="w-full" size="lg">
                Sign in
              </Button>
            </form>

            <div className="mt-6 rounded-lg border border-dashed border-secondary-300 bg-secondary-50 p-3 text-center text-xs text-secondary-500">
              <span className="font-semibold text-secondary-700">Demo credentials</span><br />
              {DEMO_CREDENTIALS.email} · {DEMO_CREDENTIALS.password}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
