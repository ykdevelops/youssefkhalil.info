import { Artwork } from "./Motion";
import React, { Suspense } from "react";
import Image from "next/image";
import { track } from "@vercel/analytics";

import homeStyles from "../styles/Home.module.css";
import styles from "../styles/Intro.module.css";

function Intro() {
  const textArray = ["Fourth-year Honours BSc in Computer Science at uOttawa", "Postgraduate Microprogram in Cybersecurity"];

  const handlePrimaryCTA = (e) => {
    e.preventDefault();
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({
        behavior: "auto",
        block: "start",
      });
    }
    window.dispatchEvent(new Event("contact:openForm"));
    track("cta_click", { location: "intro", target: "contact" });
  };

  return (
    <div id="intro" className={homeStyles.layer}>
      <div className={homeStyles.leftHalf}>
        <Artwork name="intro" className={styles.introPic} />
      </div>
      <div className={homeStyles.rightHalf}>
        <div className={homeStyles.textContainer}>
         <h1 className={styles.introName}>Youssef Khalil</h1>
          <div className={styles.introDescription}>
            {textArray.map((text, index) => (
              <p key={index} className={styles.introDescriptionLine}>
                {text}
              </p>
            ))}
          </div>
          <div className={styles.ctaRow}>
            <a
              href="#contact"
              onClick={handlePrimaryCTA}
              className={styles.primaryCTA}
              aria-label="Get in touch (opens contact form)"
            >
              Get in touch
            </a>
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
        </div>
      </div>
    </div>
  );
}

export default Intro;
