import React, { useEffect, useState } from 'react';
import { PatternId } from '../../utils/yiyuLogic';
import { UiTheme } from '../../utils/yiyuStudioCatalog';
import { RealWindowSpecimen } from '../RealWindowSpecimen';
import { YiyuLogo } from '../ui/YiyuLogo';

export interface UserProfile {
  nickname: string;
  phoneMasked: string;
  cityTag: string;
  loggedInAt: string;
}

export interface AuthScreenProps {
  theme: UiTheme;
  activePatternId: PatternId;
  canGoBack: boolean;
  onAuthSuccess: (profile: UserProfile) => void;
  onContinueAsGuest: () => void;
}

type AuthMode = 'otp' | 'password';

export const AuthScreen: React.FC<AuthScreenProps> = ({
  theme,
  activePatternId,
  canGoBack,
  onAuthSuccess,
  onContinueAsGuest,
}) => {
  const [mode, setMode] = useState<AuthMode>('otp');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const maskPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length >= 7) {
      return `${digits.slice(0, 3)}****${digits.slice(-4)}`;
    }
    return digits || '138****8024';
  };

  const handleSendOtp = () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7) {
      setErrorMsg('请先输入有效的手机号码');
      return;
    }
    setErrorMsg(null);
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setDemoCode(generated);
    setCountdown(60);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7) {
      setErrorMsg('请输入正确的手机号码');
      return;
    }
    if (mode === 'otp' && otp.trim().length < 4) {
      setErrorMsg('请输入收到的 6 位验证码');
      return;
    }
    if (mode === 'password' && password.trim().length < 4) {
      setErrorMsg('请输入至少 4 位登录密码');
      return;
    }

    setErrorMsg(null);
    onAuthSuccess({
      nickname: `西关住客 ${digits.slice(-4)}`,
      phoneMasked: maskPhone(digits),
      cityTag: '广州 · 租房改造中',
      loggedInAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleQuickLogin = (channel: 'wechat' | 'onekey') => {
    onAuthSuccess({
      nickname: channel === 'wechat' ? '岭南拾光人' : '一隅住客',
      phoneMasked: channel === 'wechat' ? '微信已绑定' : '139****6120',
      cityTag: '广州 · 租房改造中',
      loggedInAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="w-full min-h-[100dvh] surface-bg ink-text flex flex-col relative overflow-hidden screen-fade">
      {/* TOP HALF: Real Museum Stained-Glass Prelude Stage */}
      <div className="relative h-[40dvh] min-h-[290px] max-h-[360px] w-full overflow-hidden flex flex-col justify-between p-5 bg-[#151412] text-[#F6F5F0]">
        {/* Ambient Stained-Glass Caustic Refraction Glow */}
        <div
          aria-hidden="true"
          className="absolute -top-12 -left-10 w-60 h-60 rounded-full blur-[70px] caustic-drift pointer-events-none"
          style={{ background: 'rgba(216, 144, 36, 0.34)' }}
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 -right-10 w-64 h-64 rounded-full blur-[80px] caustic-drift pointer-events-none"
          style={{
            background: 'rgba(27, 78, 150, 0.38)',
            animationDelay: '1.8s',
          }}
        />

        {/* Top Bar: Optional Back or Skip */}
        <div className="relative z-10 flex items-center justify-between">
          {canGoBack ? (
            <button
              type="button"
              onClick={onContinueAsGuest}
              aria-label="返回"
              className="w-9 h-9 rounded-full fluted-glass-dark flex items-center justify-center text-white/90 cursor-pointer"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          ) : (
            <div className="flex items-center gap-2.5 text-[#F6F5F0]">
              <YiyuLogo variant="monogram" size={30} />
              <span className="text-[11px] tracking-[0.26em] text-white/80 font-medium">
                YIYU
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onContinueAsGuest}
            className="text-[12px] text-white/75 hover:text-white transition cursor-pointer"
          >
            先逛逛 ›
          </button>
        </div>

        {/* Center Illuminated Real Manchurian Window Specimen */}
        <div className="relative z-10 flex items-center gap-5 my-auto px-1">
          <div className="w-[104px] h-[138px] rounded-[12px] overflow-hidden border border-white/20 shadow-[0_18px_40px_rgba(0,0,0,0.5)] shrink-0">
            <RealWindowSpecimen
              patternId={activePatternId}
              isNight={theme === 'night'}
              doubleLeafForSingle={false}
            />
          </div>

          <div className="space-y-2">
            <h1 className="serif-title text-[30px] font-semibold tracking-[0.12em] text-[#F6F5F0] leading-none">
              一隅
            </h1>
            <p className="text-[13px] text-[#E6E0D6]/85 leading-relaxed">
              给租来的窗，
              <br />
              留一束温柔的西关光。
            </p>
            <div className="pt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#AD2E28]" />
              <span className="w-2 h-2 rounded-full bg-[#D89024]" />
              <span className="w-2 h-2 rounded-full bg-[#1B4E96]" />
              <span className="w-2 h-2 rounded-full bg-[#1E6B55]" />
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM HALF: Unboxed Architectural Sign-In Surface */}
      <div className="flex-1 surface-bg relative z-20 -mt-5 rounded-t-[28px] hairline-t px-6 pt-7 pb-10 flex flex-col justify-between">
        <div>
          {/* Clean Hairline Underline Mode Switch (Zero Rounded Tag Pills) */}
          <div className="flex items-center gap-7 hairline-b mb-7">
            <button
              type="button"
              onClick={() => {
                setMode('otp');
                setErrorMsg(null);
              }}
              className={`pb-3 text-[14px] relative transition cursor-pointer ${
                mode === 'otp'
                  ? 'ink-text font-semibold'
                  : 'muted-text hover:opacity-80'
              }`}
            >
              验证码登录
              {mode === 'otp' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[1.5px]"
                  style={{ background: 'var(--ink-primary)' }}
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('password');
                setErrorMsg(null);
              }}
              className={`pb-3 text-[14px] relative transition cursor-pointer ${
                mode === 'password'
                  ? 'ink-text font-semibold'
                  : 'muted-text hover:opacity-80'
              }`}
            >
              密码登录
              {mode === 'password' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[1.5px]"
                  style={{ background: 'var(--ink-primary)' }}
                />
              )}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Phone Field */}
            <div>
              <label
                htmlFor="auth-phone"
                className="block text-[12px] muted-text mb-1.5"
              >
                手机号码
              </label>
              <div className="flex items-center gap-3 pb-2.5 hairline-b focus-within:border-[var(--ink-primary)] transition-colors">
                <span className="text-[15px] tabular-nums muted-text shrink-0">
                  +86
                </span>
                <div className="h-4 w-[0.5px] bg-[var(--border-strong)] shrink-0" />
                <input
                  id="auth-phone"
                  name="tel"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  spellCheck={false}
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="请输入手机号"
                  className="w-full bg-transparent text-[16px] tabular-nums ink-text placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
                />
              </div>
            </div>

            {/* SMS OTP Field OR Password Field */}
            {mode === 'otp' ? (
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label
                    htmlFor="auth-otp"
                    className="block text-[12px] muted-text"
                  >
                    短信验证码
                  </label>
                  {demoCode && (
                    <button
                      type="button"
                      onClick={() => setOtp(demoCode)}
                      className="text-[11px] font-medium cursor-pointer"
                      style={{ color: 'var(--cobalt)' }}
                    >
                      演示验证码：{demoCode}（轻触填入）
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 pb-2.5 hairline-b focus-within:border-[var(--ink-primary)] transition-colors">
                  <input
                    id="auth-otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="\d{6}"
                    maxLength={6}
                    enterKeyHint="done"
                    required
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="6 位数字验证码"
                    className="w-full bg-transparent text-[16px] tabular-nums tracking-[0.22em] ink-text placeholder:tracking-normal placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
                  />

                  <button
                    type="button"
                    disabled={countdown > 0}
                    onClick={handleSendOtp}
                    className="shrink-0 text-[12px] font-medium ink-text disabled:opacity-45 cursor-pointer disabled:cursor-default"
                  >
                    {countdown > 0 ? `${countdown}s 后重发` : '获取验证码'}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-[12px] muted-text mb-1.5"
                >
                  登录密码
                </label>
                <div className="flex items-center gap-3 pb-2.5 hairline-b focus-within:border-[var(--ink-primary)] transition-colors">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    enterKeyHint="done"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入登录密码"
                    className="w-full bg-transparent text-[16px] ink-text placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="shrink-0 text-[12px] muted-text hover:ink-text cursor-pointer"
                  >
                    {showPassword ? '隐藏' : '显示'}
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <p
                role="alert"
                className="text-[12px] screen-fade"
                style={{ color: 'var(--crimson)' }}
              >
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              style={{
                background: 'var(--ink-primary)',
                color: 'var(--bg-surface)',
              }}
              className="w-full py-4 rounded-2xl text-[14px] font-medium tracking-wider shadow-md active:scale-[0.99] transition cursor-pointer"
            >
              登录并同步我的一隅
            </button>
          </form>
        </div>

        {/* Bottom Quick Sign-In & Guest Entry */}
        <div className="mt-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-[0.5px] bg-[var(--border-hairline)]" />
            <span className="text-[11px] muted-text">快捷进入</span>
            <div className="flex-1 h-[0.5px] bg-[var(--border-hairline)]" />
          </div>

          <div className="flex items-center justify-center gap-8">
            <button
              type="button"
              onClick={() => handleQuickLogin('wechat')}
              className="flex flex-col items-center gap-2 group cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full card-bg hairline flex items-center justify-center group-hover:scale-105 transition">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--emerald)"
                  strokeWidth="1.6"
                >
                  <path d="M9.5 4C5.36 4 2 6.84 2 10.35c0 1.98 1.07 3.74 2.75 4.9L4 18l3.08-1.54c.76.22 1.57.34 2.42.34 4.14 0 7.5-2.84 7.5-6.35S13.64 4 9.5 4z" />
                  <path d="M16.5 11c2.9 0 5.5 2.02 5.5 4.5 0 1.38-.76 2.61-1.95 3.43L20.5 21l-2.16-1.08c-.58.14-1.2.23-1.84.23-2.55 0-4.7-1.46-5.26-3.44" />
                </svg>
              </div>
              <span className="text-[11px] muted-text">微信体验</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('onekey')}
              className="flex flex-col items-center gap-2 group cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full card-bg hairline flex items-center justify-center group-hover:scale-105 transition">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--cobalt)"
                  strokeWidth="1.6"
                >
                  <rect x="6" y="2" width="12" height="20" rx="2.5" />
                  <line x1="10" y1="18" x2="14" y2="18" />
                </svg>
              </div>
              <span className="text-[11px] muted-text">本机一键</span>
            </button>
          </div>

          <p className="text-center text-[11px] muted-text leading-relaxed">
            登录仅在本地浏览器保存你的个人窗景方案与退租清单
          </p>
        </div>
      </div>
    </div>
  );
};
