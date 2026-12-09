import * as React from "react";
import { StaticImage } from "gatsby-plugin-image";
import Layout from "../../../components/Layout/Layout";
import SEO from "../../../components/seo";
import ModalCustom from "../../../components/Modal/ModalCustom";
import heroPhoto from "../../../images/tech-talent/hero.png";

import "../../../styles/main.scss";
import * as styles from "./tech-talent.module.scss";

const INQUIRE = "mailto:g@awesomeinc.org";

const services = ["Web Dev", "Design", "Video", "Photo", "Marketing"];

const MeetArc = ({ name }) => {
  const pathId = `meet-${name.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <svg className={styles.arc} viewBox="0 0 320 86" aria-hidden="true">
      <path id={pathId} d="M12,78 Q160,8 308,78" fill="none" />
      <text className={styles.arcText}>
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          {`MEET ${name.toUpperCase()}`}
        </textPath>
      </text>
    </svg>
  );
};

const Person = ({ id, name, role, onPortfolio, children }) => (
  <article id={id} className={styles.person}>
    <MeetArc name={name} />
    <div className={styles.photo}>{children}</div>
    <h3 className={styles.role}>{role}</h3>
    <button
      type="button"
      className={styles.portfolio}
      onClick={() => onPortfolio({ name, title: role })}
    >
      Portfolio
    </button>
  </article>
);

const TechTalentPage = () => {
  const [catalog, setCatalog] = React.useState(null);

  return (
    <Layout>
      <SEO
        title="Fellowship Tech Talent"
        description="Meet the Awesome Inc fellowship tech team for web development, design, video, photography, and marketing."
      />

      <section className={styles.hero}>
        <img src={heroPhoto} alt="" className={styles.heroImage} />
        <div className={styles.heroContent}>
          <h1>Fellowship Tech Talent</h1>
          <a className={styles.inquire} href={INQUIRE}>
            Inquire Now
          </a>
        </div>
      </section>

      <section className={styles.services}>
        <div className={styles.servicesInner}>
          <h2>Services</h2>
          <p>
            Your acceptance into the Fellowship grants you access to a variety
            of resources and services. How can we help you accelerate your
            startup?
          </p>
          <ul className={styles.serviceList}>
            {services.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </div>
      </section>
      <div className={styles.wave} aria-hidden="true" />

      <section className={styles.team}>
        <Person
          id="kyle"
          name="Kyle"
          role="Web Development"
          onPortfolio={setCatalog}
        >
          <StaticImage
            src="../../../images/uploads/kyleraney-wall.jpg"
            alt="Kyle Raney"
            width={420}
            height={420}
            placeholder="blurred"
          />
        </Person>
        <Person
          id="jacqueline"
          name="Jacqueline"
          role="Graphic Design"
          onPortfolio={setCatalog}
        >
          <StaticImage
            src="../../../images/tech-talent/jacqueline.png"
            alt="Jacqueline Benson"
            width={420}
            height={420}
            placeholder="blurred"
          />
        </Person>
        <Person
          id="liam"
          name="Liam"
          role="Videography"
          onPortfolio={setCatalog}
        >
          <StaticImage
            src="../../../images/tech-talent/liam.png"
            alt="Liam"
            width={420}
            height={420}
            placeholder="blurred"
          />
        </Person>
        <Person
          id="hannah"
          name="Hannah"
          role="Photography"
          onPortfolio={setCatalog}
        >
          <StaticImage
            src="../../../images/tech-talent/hannah.png"
            alt="Hannah Eberts"
            width={420}
            height={420}
            placeholder="blurred"
          />
        </Person>
        <Person
          id="camden"
          name="Camden"
          role="Marketing"
          onPortfolio={setCatalog}
        >
          <StaticImage
            src="../../../images/tech-talent/camden.png"
            alt="Camden Sloss"
            width={420}
            height={420}
            placeholder="blurred"
          />
        </Person>
        <aside className={styles.referral}>
          <h2>
            Looking for financial
            <br />
            or legal services?
          </h2>
          <p>
            Email <a href={INQUIRE}>g@awesomeinc.org</a>
            <br />
            for more information.
          </p>
        </aside>
      </section>

      <section className={styles.request}>
        <StaticImage
          src="../../../images/tech-talent/request.png"
          alt=""
          className={styles.requestImage}
          layout="fullWidth"
          placeholder="blurred"
          objectFit="cover"
          objectPosition="center"
        />
        <div className={styles.requestContent}>
          <h2>Project Request Form</h2>
          <p>Let us know what you need.</p>
          <a className={styles.inquire} href={INQUIRE}>
            Inquire Now
          </a>
        </div>
      </section>
      <ModalCustom
        lgShow={Boolean(catalog)}
        hide={() => setCatalog(null)}
        title={catalog ? `${catalog.title} catalog` : "Catalog"}
        content={
          <p className={styles.catalogPlaceholder}>
            {catalog
              ? `The ${catalog.title.toLowerCase()} portfolio will show up here.`
              : null}
          </p>
        }
      />
    </Layout>
  );
};

export default TechTalentPage;
