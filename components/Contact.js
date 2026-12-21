import { Artwork } from "./Motion";
import React, { Suspense, useState, useEffect, useRef } from "react";
import Image from "next/image";
import { track } from "@vercel/analytics";
import homeStyles from "../styles/Home.module.css";
import styles from "../styles/Contact.module.css";

export default function Contact() {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: '',
        company: '', // Optional field
        honeypot: '' // Honeypot field for spam protection (hidden from users)
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null); // 'success' or 'error'
    const [submitMessage, setSubmitMessage] = useState('');
    const nameInputRef = useRef(null);

    const openButton = useRef(null);
    const restoreFocus = useRef(false);

    const closeForm = () => {
        restoreFocus.current = true;
        setIsFormOpen(false);
    };

    useEffect(() => {
        if (isFormOpen) {

            nameInputRef.current?.focus?.();
            track("contact_form_open", { location: "contact" });
        } else if (restoreFocus.current) {
            openButton.current?.focus();
            restoreFocus.current = false;
        }
    }, [isFormOpen]);

    useEffect(() => {
        const handleOpen = () => {
            if (isFormOpen) nameInputRef.current?.focus();
            setIsFormOpen(true);
        };

        window.addEventListener('contact:openForm', handleOpen);
        return () => window.removeEventListener('contact:openForm', handleOpen);
    }, [isFormOpen]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear status message when user starts typing
        if (submitStatus) {
            setSubmitStatus(null);
            setSubmitMessage('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus(null);
        setSubmitMessage('');

        try {
            // Create a timeout promise
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Request timeout')), 15000)
            );

            // Create the fetch promise
            const fetchPromise = fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            // Race between fetch and timeout
            const response = await Promise.race([fetchPromise, timeoutPromise]);

            const data = await response.json();

            if (response.ok) {
                setSubmitStatus('success');
                setSubmitMessage('Thank you! Your message has been sent successfully.');
                track("contact_submit", { status: "success" });
                // Reset form
                setFormData({
                    name: '',
                    email: '',
                    message: '',
                    company: '',
                    honeypot: ''
                });
            } else {
                setSubmitStatus('error');
                track("contact_submit", { status: "error" });
                // Show detailed error message from API
                const errorMsg = data.message || data.error || 'Failed to send message. Please try again.';
                console.error('API Error Response:', data);
                setSubmitMessage(errorMsg);
            }
        } catch (error) {
            setSubmitStatus('error');
            track("contact_submit", { status: "error" });
            if (error.message === 'Request timeout') {
                setSubmitMessage('Request timed out. Please check your connection and try again.');
            } else {
                setSubmitMessage('An error occurred. Please try again later.');
            }
            console.error('Error submitting form:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div id="contact" className={styles.contactSection}>
            <div className={styles.contactWrapper}>
                {/* Left Column */}
                <div className={styles.contactLeftColumn}>
                    {/* Illustration */}
                    <Artwork name="outro" className={styles.contactImage} />

                    {/* Icon Links Row */}
                    <div className={homeStyles.contactIconLinks}>
                        <a
                            aria-label="Resume (PDF)" href="https://ykdevelops.s3.us-east-2.amazonaws.com/contact/Youssef_Khalil_2025_Resume+(3).pdf"
                            target="_blank"
                            rel="noreferrer"
                            download
                            className={homeStyles.contactIconLink}
                        >
                            <Suspense fallback={<div className={homeStyles.loaderImage}></div>}>
                                <Image
                                    src="https://ykdevelops.s3.us-east-2.amazonaws.com/contact/resumeIcon.png"
                                    alt=""
                                    sizes="64px" width={397}
                                    height={512}
                                    className={homeStyles.contactIconSmall}
                                />
                            </Suspense>
                            <span className={homeStyles.contactIconLabel}>Resume</span>
                        </a>

                        <a
                            aria-label="LinkedIn" href="https://linkedin.com/in/ykdevelops"
                            target="_blank"
                            rel="noreferrer"
                            className={homeStyles.contactIconLink}
                        >
                            <Suspense fallback={<div className={homeStyles.loaderImage}></div>}>
                                <Image
                                    src="https://ykdevelops.s3.us-east-2.amazonaws.com/contact/linkedin2.png"
                                    alt=""
                                    sizes="64px" width={500}
                                    height={500}
                                    className={homeStyles.contactIconSmall}
                                />
                            </Suspense>
                            <span className={homeStyles.contactIconLabel}>LinkedIn</span>
                        </a>

                        <a
                            aria-label="GitHub" href="https://github.com/ykdevelops"
                            target="_blank"
                            rel="noreferrer"
                            className={homeStyles.contactIconLink}
                        >
                            <Suspense fallback={<div className={homeStyles.loaderImage}></div>}>
                                <Image
                                    src="https://ykdevelops.s3.us-east-2.amazonaws.com/contact/github.png"
                                    alt=""
                                    sizes="64px" width={500}
                                    height={500}
                                    className={homeStyles.contactIconSmall}
                                />
                            </Suspense>
                            <span className={homeStyles.contactIconLabel}>GitHub</span>
                        </a>

                    </div>
                </div>

                {/* Right Column */}
                <div className={styles.contactRightColumn}>
                    {!isFormOpen && (
                        <>
                            <p className={styles.contactThankYou}>Thank you for exploring my portfolio!</p>
                            <h2 className={styles.contactHeadline}>How can I help you?</h2>
                        </>
                    )}

                    {/* Trigger (opens form) */}
                    {!isFormOpen && (
                        <div className={styles.contactOpenFormContainer}>
                            <button
                                type="button"
                                className={styles.contactOpenFormButton}
                                onClick={() => setIsFormOpen(true)}
                                ref={openButton}
                                aria-controls="contact-form-panel"
                            >
                                Send Youssef an email
                            </button>
                        </div>
                    )}

                    {/* Contact Form Panel (animated open/close) */}
                    <div
                        id="contact-form-panel"
                        className={`${styles.contactFormPanel} ${isFormOpen ? styles.contactFormPanelOpen : ''}`}
                        inert={isFormOpen ? undefined : ""}
                        onKeyDown={event => {
                            if (event.key === "Escape") closeForm();
                        }}
                    >
                        <button
                            type="button"
                            className={styles.contactFormCloseButton}
                            onClick={closeForm}
                            aria-label="Close contact form"
                        >
                            ×
                        </button>
                        <form
                            id="contact-form"
                            className={styles.contactForm}
                            onSubmit={handleSubmit}
                            style={{ position: 'relative' }}
                        >
                            <div className={styles.contactFormField}>
                                <label htmlFor="name" className={styles.contactFormLabel}>Name</label>
                                <input
                                    ref={nameInputRef}
                                    type="text"
                                    id="name" autoComplete="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className={styles.contactFormInput}
                                    disabled={!isFormOpen}
                                    required
                                />
                            </div>

                            <div className={styles.contactFormField}>
                                <label htmlFor="email" className={styles.contactFormLabel}>Email</label>
                                <input
                                    type="email"
                                    id="email" autoComplete="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={styles.contactFormInput}
                                    disabled={!isFormOpen}
                                    required
                                />
                            </div>

                            <div className={styles.contactFormField}>
                                <label htmlFor="message" className={styles.contactFormLabel}>Message</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    className={styles.contactFormTextarea}
                                    rows={6}
                                    disabled={!isFormOpen}
                                    required
                                />
                            </div>

                            {/* Honeypot field - hidden from users but visible to bots */}
                            <div style={{ 
                                position: 'absolute', 
                                left: '-9999px', 
                                opacity: 0, 
                                pointerEvents: 'none',
                                width: '1px',
                                height: '1px',
                                overflow: 'hidden'
                            }}>
                                <label htmlFor="honeypot">Leave this field blank</label>
                                <input
                                    type="text"
                                    id="honeypot"
                                    name="honeypot"
                                    value={formData.honeypot}
                                    onChange={handleChange}
                                    tabIndex="-1"
                                    autoComplete="off"
                                    aria-hidden="true"
                                    disabled={!isFormOpen}
                                />
                            </div>

                            <div className={styles.contactSubmitButtonContainer}>
                                <button 
                                    type="submit" 
                                    className={styles.contactSubmitButton}
                                    disabled={!isFormOpen || isSubmitting}
                                >
                                    {isSubmitting ? 'Sending...' : 'Send Message'}
                                </button>
                            </div>
                            
                            <div role="status" aria-atomic="true">
                            {submitStatus && (
                                <div 
                                    className={`${styles.contactFormMessage} ${
                                        submitStatus === 'success' 
                                            ? styles.contactFormMessageSuccess 
                                            : styles.contactFormMessageError
                                    }`}
                                >
                                    {submitMessage}
                                </div>
                            )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
