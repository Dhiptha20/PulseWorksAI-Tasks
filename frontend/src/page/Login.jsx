import { useState } from 'react';
import { signIn } from '../services/authService.js';

function Login() {
    const [message, setMessage] = useState(() => (
        new URLSearchParams(window.location.search).get('registered') === '1'
            ? 'Account created successfully. Please log in.'
            : ''
    ));
    const [success, setSuccess] = useState(() => (
        new URLSearchParams(window.location.search).get('registered') === '1'
    ));
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');
        setSuccess(false);
        setSubmitting(true);

        const formData = new FormData(event.currentTarget);

        try {
            const response = await signIn({
                email: String(formData.get('email')).trim(),
                password: String(formData.get('password'))
            });

            if (!response.data.token) {
                setMessage('The server did not return an authentication token.');
                return;
            }

            window.localStorage.setItem('pulseworks_token', response.data.token);
            window.location.assign('/');
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to sign in. Check that the backend is running.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card">
                <a className="auth-brand" href="/" aria-label="PulseWorks home">
                    <span className="brand-logo">P</span>
                    <span className="auth-brand-name">PulseWorks</span>
                </a>

                <span className="auth-eyebrow">TASKS WORKSPACE</span>
                <h1>Welcome back</h1>
                <p className="auth-description">Log in to continue to your workspace.</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label>
                        Email address
                        <input
                            type="email"
                            name="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            required
                        />
                    </label>

                    <label>
                        Password
                        <input
                            type="password"
                            name="password"
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            required
                        />
                    </label>

                    <button className="primary-btn auth-submit" type="submit" disabled={submitting}>
                        {submitting ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                {message && (
                    <p className={`auth-message${success ? ' success' : ''}`} role={success ? 'status' : 'alert'}>
                        {message}
                    </p>
                )}

                <p className="auth-switch">
                    Don’t have an account? <a href="/signup">Create one</a>
                </p>
                <a className="auth-back-link" href="/">Back to workspace</a>
            </section>
        </main>
    );
}

export default Login;
