import React, { useEffect } from "react";
import WorkspacePageShell from "../../workspace/shared/WorkspacePageShell";
import WorkspaceSparkHero from "../../workspace/shared/WorkspaceSparkHero";
import WorkspaceSparkSection from "../../workspace/shared/WorkspaceSparkSection";
import WorkspaceOfferingTiles from "../../workspace/shared/WorkspaceOfferingTiles";
import WorkspaceStartupsSection from "../../workspace/shared/WorkspaceStartupsSection";
import WorkspaceMembershipBand from "../../workspace/shared/WorkspaceMembershipBand";
import WorkspaceVideoStrip from "../../workspace/shared/WorkspaceVideoStrip";
import WorkspaceSparkAmenities from "../../workspace/shared/WorkspaceSparkAmenities";
import WorkspaceSparkContact from "../../workspace/shared/WorkspaceSparkContact";
import WorkspaceSparkCta from "../../workspace/shared/WorkspaceSparkCta";
import {
  WORKSPACE_CTAS,
  ZOHO_EMBEDS,
} from "../../workspace/constants/ctaPlaceholders";
import {
  HUB_HERO,
  HUB_STORY,
  HUB_MEMBERSHIPS,
} from "../../workspace/data/pageContent";
import * as styles from "../../workspace/shared/workspaceShared.module.scss";

function publishedText(value, fallback) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

const WorkspacePage = ({ pageContext }) => {
  const content = pageContext.workspaceContent || {};
  const offeringImages = {
    "/coworking": content.coworkingImage,
    "/private-office": content.privateOfficeImage,
    "/virtual-office": content.privateOfficeImage,
    "/conference-rooms": content.conferenceImage,
    "/book-events": content.eventsImage,
  };

  useEffect(() => {
    if (window.location.hash === "#tour") {
      window.location.replace(ZOHO_EMBEDS.bookTour);
    }
  }, []);

  return (
    <WorkspacePageShell>
      <WorkspaceSparkHero
        eyebrow={publishedText(content.heroEyebrow, HUB_HERO.eyebrow)}
        title={publishedText(content.heroTitle, HUB_HERO.title)}
        lead={publishedText(content.heroLead, HUB_HERO.lead)}
        stats={publishedText(content.heroStats, HUB_HERO.stats)}
        primaryCta={WORKSPACE_CTAS.bookTour}
        secondaryCta={WORKSPACE_CTAS.buyDayPass}
      />

      <WorkspaceSparkSection
        variant="muted"
        eyebrow="A Place to Start. A Place to Stay."
        title="Explore Our Workspace"
      >
        <WorkspaceOfferingTiles images={offeringImages} />
      </WorkspaceSparkSection>

      <WorkspaceStartupsSection image={content.startupsImage} />

      <WorkspaceSparkSection
        variant="light"
        eyebrow="Memberships"
        title="Find the Right Fit"
        lead="Compare options below or visit each offering for full details."
      >
        <div className={styles.membershipStack}>
          {HUB_MEMBERSHIPS.map((item) => (
            <WorkspaceMembershipBand
              key={item.title}
              eyebrow={item.eyebrow}
              title={item.title}
              price={item.price}
              body={item.body}
              linkCta={{ label: item.ctaLabel, path: item.path }}
            />
          ))}
          <WorkspaceMembershipBand
            eyebrow="Built for Community"
            title="Book Events"
            price="Custom packages"
            body="Host meetups, trainings, and community gatherings in our event-ready spaces."
            linkCta={{ label: "Book event space", path: "/book-events" }}
          />
        </div>
      </WorkspaceSparkSection>

      <WorkspaceVideoStrip videoUrl={content.videoUrl} />
      <WorkspaceSparkAmenities />

      <WorkspaceSparkSection
        variant="light"
        eyebrow={publishedText(content.storyEyebrow, HUB_STORY.eyebrow)}
        title={publishedText(content.storyTitle, HUB_STORY.title)}
        titleStyle="sub"
      >
        <p className={styles.prose}>
          {publishedText(content.storyBody, HUB_STORY.body)}
        </p>
      </WorkspaceSparkSection>

      <WorkspaceSparkContact contactCta={null} />
    </WorkspacePageShell>
  );
};

export default WorkspacePage;
