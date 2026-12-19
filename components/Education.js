import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import homeStyles from '../styles/Home.module.css';
import styles from '../styles/Education.module.css';
import { educationEntries } from '../lib/education';
import { COURSE_STATUSES } from '../lib/coursework';

const STATUS_LABELS = {
  [COURSE_STATUSES.COMPLETED]: 'Completed',
  [COURSE_STATUSES.IN_PROGRESS]: 'In Progress',
  [COURSE_STATUSES.UPCOMING]: 'Upcoming',
};

function CredentialLink({ credential }) {
  if (!credential) return null;

  return (
    <a
      href={credential.url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.eduLink}
    >
      {credential.label}
      <Image src="/leave-website.svg" alt="" width={24} height={16} unoptimized />
    </a>
  );
}

function CertificatePreview({ entry }) {
  const { credential } = entry;

  if (!credential) return null;

  return (
    <section className={styles.certificateSection} aria-labelledby={`${entry.id}-certificate-heading`}>
      <div className={styles.certificateSectionHeader}>
        <h3 id={`${entry.id}-certificate-heading`} className={styles.certificateSectionTitle}>
          Certificate Preview
        </h3>
        <CredentialLink credential={credential} />
      </div>

      <div className={styles.certificatePreview}>
        <div className={styles.certificateAccent} aria-hidden="true" />
        <div className={styles.certificateMark}>
          <Image
            src={credential.previewImage}
            alt={credential.previewImageAlt}
            width={220}
            height={220}
            className={styles.certificateImage}
          />
        </div>
        <div className={styles.certificateCopy}>
          <span className={styles.certificateEyebrow}>Verified credential</span>
          <h4 className={styles.certificateName}>{entry.name}</h4>
          <p className={styles.certificateIssuer}>Issued by {credential.issuer}</p>
          <p className={styles.certificateDate}>{entry.date}</p>
        </div>
      </div>
    </section>
  );
}

function CourseworkList({ categories, scrollRef }) {
  const courses = categories.flatMap((category) => category.courses);
  const courseworkSummary = courses.reduce(
    (summary, course) => {
      summary[course.status] += 1;
      return summary;
    },
    {
      [COURSE_STATUSES.COMPLETED]: 0,
      [COURSE_STATUSES.IN_PROGRESS]: 0,
      [COURSE_STATUSES.UPCOMING]: 0,
    }
  );

  return (
    <div className={styles.courseworkSection}>
      <div className={styles.courseworkHeader}>
        <div>
          <h3 className={styles.courseworkTitle}>Academic Coursework</h3>
          <p className={styles.courseworkSummary}>
            {courseworkSummary[COURSE_STATUSES.COMPLETED]} Completed
            <span aria-hidden="true"> · </span>
            {courseworkSummary[COURSE_STATUSES.IN_PROGRESS]} In Progress
            <span aria-hidden="true"> · </span>
            {courseworkSummary[COURSE_STATUSES.UPCOMING]} Upcoming
          </p>
        </div>
        <span className={styles.courseCount}>{courses.length} courses</span>
      </div>

      <div ref={scrollRef} role="region" aria-label="Courses by subject" className={styles.courseworkScroll} tabIndex="0">
        {categories.map((category) => (
          <section key={category.name} className={styles.courseCategory}>
            <h4 className={styles.courseCategoryTitle}>{category.name}</h4>
            <ul className={styles.courseList}>
              {category.courses.map((course) => (
                <li
                  key={course.code}
                  className={styles.courseItem}
                  aria-label={`${course.code}, ${course.name}, ${STATUS_LABELS[course.status]}`}
                >
                  <span className={styles.courseCode}>{course.code}</span>
                  <span className={styles.courseName}>{course.name}</span>
                  {course.status !== COURSE_STATUSES.COMPLETED && (
                    <span
                      className={`${styles.courseStatus} ${
                        course.status === COURSE_STATUSES.IN_PROGRESS
                          ? styles.courseStatusInProgress
                          : styles.courseStatusUpcoming
                      }`}
                    >
                      {STATUS_LABELS[course.status]}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function EducationDetail({ entry, scrollRef, mobile = false }) {
  const hasCoursework = entry.coursework.length > 0;

  return (
    <article
      className={`${styles.detailPanel} ${mobile ? styles.mobileDetailPanel : ''}`}
      aria-label={`${entry.name} details`}
    >
      <div key={entry.id} className={styles.detailContent}>
        {hasCoursework && (
          <CourseworkList categories={entry.coursework} scrollRef={scrollRef} />
        )}
        {!hasCoursework && entry.credential && <CertificatePreview entry={entry} />}
      </div>
    </article>
  );
}

export default function Education() {
  const [selectedId, setSelectedId] = useState(educationEntries[0].id);
  const [mobileOpenId, setMobileOpenId] = useState(educationEntries[0].id);
  const [isMobile, setIsMobile] = useState(false);
  const desktopScrollRef = useRef(null);
  const mobileScrollRef = useRef(null);

  const selectedEntry = useMemo(
    () => educationEntries.find((entry) => entry.id === selectedId) || educationEntries[0],
    [selectedId]
  );

  useEffect(() => {
    if (desktopScrollRef.current) desktopScrollRef.current.scrollTop = 0;
    if (mobileScrollRef.current) mobileScrollRef.current.scrollTop = 0;
  }, [selectedId, mobileOpenId]);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const updateViewport = () => setIsMobile(mobileQuery.matches);

    updateViewport();
    mobileQuery.addEventListener('change', updateViewport);

    return () => mobileQuery.removeEventListener('change', updateViewport);
  }, []);

  const handleEntrySelect = (entryId) => {
    if (isMobile) {
      setSelectedId(entryId);
      setMobileOpenId((openId) => (openId === entryId ? null : entryId));
      return;
    }

    setSelectedId(entryId);
    setMobileOpenId(entryId);
  };

  return (
    <div id="education" className={homeStyles.layer}>
      <div className={styles.educationContainer}>
        <div className={homeStyles.containerTitleRow}>
          <Suspense fallback={<div className={homeStyles['loading-image']}></div>}>
            <Image
              src="https://ykdevelops.s3.us-east-2.amazonaws.com/education/education.png"
              alt=""
              width={150}
              height={150}
              className={homeStyles.sectionTitleIcon}
            />
          </Suspense>
          <h2 className={homeStyles.sectionTitle}>Education</h2>
        </div>

        <div className={styles.educationLayout}>
          <div role="group" className={styles.educationNav} aria-label="Education entries">
            {educationEntries.map((entry) => {
              const isMobileExpanded = entry.id === mobileOpenId;
              const isSelected = isMobile
                ? isMobileExpanded
                : entry.id === selectedId;

              return (
                <React.Fragment key={entry.id}>
                  <button
                    type="button"
                    className={`${styles.educationCard} ${isSelected ? styles.educationCardSelected : ''}`}
                    onClick={() => handleEntrySelect(entry.id)}
                    aria-pressed={isMobile ? undefined : isSelected}
                    aria-expanded={isMobile ? isSelected : undefined}
                  >
                    <Image
                      src={entry.logo}
                      alt=""
                      width={72}
                      height={72}
                      className={styles.cardLogo}
                    />
                    <span className={styles.cardText}>
                      <span className={styles.cardName}>{entry.cardLabel}</span>
                      {entry.qualifications.map((qualification) => (
                        <span key={qualification} className={styles.cardQualification}>
                          {qualification}
                        </span>
                      ))}
                      {(entry.date || entry.academicStatus) && (
                        <span className={styles.cardDate}>
                          {[entry.date, entry.academicStatus].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </span>
                    <svg
                      className={styles.cardChevron}
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="m9 6 6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {isMobile && isMobileExpanded && (
                    <div className={styles.mobileDetail}>
                      <EducationDetail
                        entry={entry}
                        scrollRef={mobileScrollRef}
                        mobile
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className={styles.desktopDetail} aria-live="polite">
            {!isMobile && <EducationDetail entry={selectedEntry} scrollRef={desktopScrollRef} />}
          </div>
        </div>
      </div>
    </div>
  );
}
