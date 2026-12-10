import React, { useState } from "react";
import Thumbnail from "../../images/private-office-thumbnail.png";
import ModalCustom from "../../components/Modal/ModalCustom";
import WorkspaceSparkCta from "./WorkspaceSparkCta";
import { WORKSPACE_CTAS } from "../constants/ctaPlaceholders";
import { FaPlay } from "react-icons/fa";
import * as styles from "./workspaceShared.module.scss";

const DEFAULT_VIDEO_ID = "QItnXb9IBd8";

function youtubeId(value) {
  if (!value) return DEFAULT_VIDEO_ID;
  try {
    const url = new URL(value);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.split("/").filter(Boolean)[0] || DEFAULT_VIDEO_ID;
    }
    if (url.pathname.startsWith("/embed/")) {
      return url.pathname.split("/")[2] || DEFAULT_VIDEO_ID;
    }
    return url.searchParams.get("v") || DEFAULT_VIDEO_ID;
  } catch {
    return DEFAULT_VIDEO_ID;
  }
}

function youtubeEmbedSrc(videoUrl) {
  const params = new URLSearchParams({ rel: "0", autoplay: "1" });
  if (typeof window !== "undefined" && window.location?.origin) {
    params.set("origin", window.location.origin);
  }
  return `https://www.youtube.com/embed/${youtubeId(videoUrl)}?${params.toString()}`;
}

const WorkspaceVideoStrip = ({ videoUrl }) => {
  const [show, setShow] = useState(false);
  const embedSrc = youtubeEmbedSrc(videoUrl);

  return (
    <>
      <section className={styles.videoStrip}>
        <div className={styles.videoStripInner}>
          <div>
            <span className={styles.eyebrowAccent}>The Building</span>
            <h2 className={styles.sectionTitle}>See the Space</h2>
            <p className={styles.prose}>
              Take a virtual look at Awesome Inc Workspace — open desks, private
              offices, and meeting areas in downtown Lexington.
            </p>
            <WorkspaceSparkCta
              cta={WORKSPACE_CTAS.bookTour}
              variant="primary"
            />
          </div>
          <button
            type="button"
            className={styles.videoThumb}
            onClick={() => setShow(true)}
            aria-label="Play workspace tour video"
          >
            <img src={Thumbnail} alt="" />
            <span className={styles.playBtn} aria-hidden>
              <FaPlay />
            </span>
          </button>
        </div>
      </section>

      <ModalCustom
        lgShow={show}
        hide={() => setShow(false)}
        title="Workspace tour"
        scrollable={false}
        bodyClassName="bg-white"
        content={
          show ? (
            <div className={styles.videoFrame}>
              <iframe
                title="Awesome Inc workspace tour"
                src={embedSrc}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : null
        }
      />
    </>
  );
};

export default WorkspaceVideoStrip;
