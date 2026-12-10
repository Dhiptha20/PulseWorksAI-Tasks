import { useState } from 'react';
import { signUp } from '../services/authService.js';

function SignUp() {
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');
        setSubmitting(true);

        const formData = new FormData(event.currentTarget);

        try {
            await signUp({
                name: String(formData.get('name')).trim(),
                email: String(formData.get('email')).trim(),
                password: String(formData.get('password'))
            });

            window.location.replace('/login?registered=1');
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to create your account. Check that the backend is running.'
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

                <span className="auth-eyebrow">GET STARTED</span>
                <h1>Create your account</h1>
                <p className="auth-description">Set up an account for your workspace.</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label>
                        Full name
                        <input
                            type="text"
                            name="name"
                            autoComplete="name"
                            placeholder="Your name"
                            required
                        />
                    </label>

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
                            autoComplete="new-password"
                            placeholder="Create a password"
                            minLength={8}
                            required
                        />
                    </label>

                    <button className="primary-btn auth-submit" type="submit" disabled={submitting}>
                        {submitting ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                {message && <p className="auth-message" role="alert">{message}</p>}

                <p className="auth-switch">
                    Already have an account? <a href="/login">Login</a>
                </p>
                <a className="auth-back-link" href="/">Back to workspace</a>
            </section>
        </main>
    );
}

export default SignUp;
