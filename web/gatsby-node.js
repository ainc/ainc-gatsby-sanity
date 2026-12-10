const fs = require("fs");
const path = require("path");
const { createClient } = require("@sanity/client");
const { createFilePath } = require("gatsby-source-filesystem");
const { paginate } = require("gatsby-awesome-pagination");
const { createRedirect } = require("gatsby-plugin-netlify");

const WORKSPACE_PAGE_QUERY = `*[_id=="workspacePage"][0]{
  heroEyebrow, heroTitle, heroLead, heroStats,
  storyEyebrow, storyTitle, storyBody, videoUrl,
  "startupsImage": startupsImage.asset->url,
  "coworkingImage": coworkingImage.asset->url,
  "privateOfficeImage": privateOfficeImage.asset->url,
  "conferenceImage": conferenceImage.asset->url,
  "eventsImage": eventsImage.asset->url
}`;

let workspaceContentPromise;

async function fetchPublishedWorkspace() {
  const projectId = process.env.GATSBY_SANITY_PROJECT_ID || "y716vocf";
  const dataset = process.env.GATSBY_SANITY_DATASET || "production";
  const url = new URL(
    `https://${projectId}.api.sanity.io/v2021-06-07/data/query/${dataset}`,
  );
  url.searchParams.set("query", WORKSPACE_PAGE_QUERY);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Sanity query failed (${response.status})`);
  }
  const json = await response.json();
  return json.result || null;
}

function loadWorkspaceContent(reporter) {
  if (!workspaceContentPromise) {
    workspaceContentPromise = fetchPublishedWorkspace().catch((error) => {
      reporter?.warn?.(`Workspace page: ${error.message}`);
      return null;
    });
  }
  return workspaceContentPromise;
}

const EMAIL_SIGNATURE_IMAGE = "email-signature-banner.png";
const EMAIL_SIGNATURE_LINK = "https://awesomeinc.org/events/5across/";
const ZOOM_ROOM_URL = "https://us05web.zoom.us/j/3524348051?omn=87372291433";

async function fetchPublishedEmailSignature(reporter) {
  const projectId = process.env.GATSBY_SANITY_PROJECT_ID || "y716vocf";
  const dataset = process.env.GATSBY_SANITY_DATASET || "production";
  const client = createClient({
    projectId,
    dataset,
    apiVersion: "2021-06-07",
    useCdn: false,
    token: process.env.SANITY_READ_TOKEN,
  });
  const doc = await client.fetch(
    '*[_id=="emailSignature"][0]{alt,link,"imageUrl":image.asset->url}',
  );
  if (!doc?.link && !doc?.imageUrl) return null;
  reporter.info(`Email signature: published link is ${doc.link || "(none)"}.`);
  return {
    alt: doc.alt,
    link: doc.link,
    image: doc.imageUrl ? { asset: { url: doc.imageUrl } } : null,
  };
}

function replaceEmailSignatureRedirect(publicDir, link, reporter) {
  const filePath = path.join(publicDir, "_redirects");
  const existing = fs.existsSync(filePath)
    ? fs.readFileSync(filePath, "utf8").split(/\r?\n/)
    : [];
  const kept = existing.filter(
    (line) =>
      line &&
      !line.includes("entrepreneurhof.com") &&
      !/^\/email-signature(\/)?\s/.test(line) &&
      !/^https?:\/\/(?:www\.)?awesomeinc\.org\/email-signature\/?\s/.test(line),
  );
  const rules = [
    `/email-signature  ${link}  302!`,
    `/email-signature/  ${link}  302!`,
  ];
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(filePath, [...rules, ...kept].join("\n") + "\n");
  reporter.info(
    `Email signature: wrote redirect rules to ${filePath}, removed ${existing.length - kept.length} old rules.`,
  );
}

async function getEmailSignature({ graphql, reporter }) {
  try {
    // The source plugin skips this document when it is missing from the
    // deployed GraphQL schema, and a stale GraphQL node can keep the old link.
    const published = await fetchPublishedEmailSignature(reporter);
    if (published) return published;
  } catch (error) {
    reporter.warn(`Email signature: Sanity API query failed. ${error.message}`);
  }

  try {
    // Introspection is always valid. Querying a missing field fails the
    // production build, so skip that query when the type is absent.
    const typeResult = await graphql(`
      {
        __type(name: "SanityEmailSignature") {
          name
        }
      }
    `);

    if (!typeResult.errors && typeResult.data?.__type) {
      const result = await graphql(`
        {
          sanityEmailSignature(_id: { eq: "emailSignature" }) {
            alt
            link
            image {
              asset {
                url
              }
            }
          }
        }
      `);

      if (
        !result.errors &&
        result.data?.sanityEmailSignature?.image?.asset?.url
      ) {
        return result.data.sanityEmailSignature;
      }
    }
  } catch (error) {
    reporter.warn(`Email signature: GraphQL query failed. ${error.message}`);
  }

  reporter.info(
    "Email signature: no published Sanity document, using the static fallback.",
  );
  return null;
}

async function createBlogPostPages(graphql, actions) {
  const { createPage, createRedirect } = actions;
  const result = await graphql(`
    {
      allSanityBlog {
        totalCount
        edges {
          node {
            date(formatString: "MMMM DD, YYYY")
            slug {
              current
            }
            title
            previewText
            body
            thumbnail {
              asset {
                url
              }
            }
            reference {
              name
              picture {
                asset {
                  gatsbyImageData(
                    height: 54
                    width: 54
                    placeholder: DOMINANT_COLOR
                  )
                }
              }
              title
            }
          }
        }
      }
    }
  `);

  // console.log(JSON.stringify(result, null, 4));

  if (result.errors) throw result.errors;

  //Create individual blog post
  const postEdges = result.data.allSanityBlog.edges;

  postEdges.forEach((edge) => {
    // const id = edge.node.id;
    const path = `/blog/${edge.node.slug.current}`;

    createPage({
      path: path,
      component: require.resolve("./src/templates/blog/blog-template.js"),
      context: {
        post: edge.node,
      },
    });
  });

  // Create a single blog list page
  createPage({
    path: `/blog`,
    component: require.resolve("./src/templates/blog/blog-list-template.js"),
    context: {},
  });

  // Redirect legacy numeric pagination routes (/blog/2, /blog/3, ...) to /blog
  const blogCount = result.data.allSanityBlog.totalCount;
  const blogsPerPage = 10;
  const numBlogs = Math.ceil(blogCount / blogsPerPage);
  for (let i = 2; i <= numBlogs; i++) {
    createRedirect({
      fromPath: `/blog/${i}`,
      toPath: `/blog`,
      isPermanent: true,
      force: true,
      redirectInBrowser: true,
    });
    createRedirect({
      fromPath: `/blog/${i}/`,
      toPath: `/blog`,
      isPermanent: true,
      force: true,
      redirectInBrowser: true,
    });
  }
}

async function createPodcastPages(graphql, actions) {
  const { createPage } = actions;
  const result = await graphql(`
    {
      allFeedAnchorPodcast(sort: { isoDate: DESC }) {
        totalCount
        nodes {
          title
        }
      }
    }
  `);

  if (result.errors) {
    reporter.panicOnBuild(`Error while running GraphQL query.`);
    return;
  }

  const posts = result.data.allFeedAnchorPodcast.nodes;
  const postsPerPage = 10; //changed from 9 to 10
  const numPages = Math.ceil(posts.length / postsPerPage);

  //pagination with import
  Array.from({ length: numPages }).forEach((_, i) => {
    createPage({
      path: i === 0 ? `/podcast` : `/podcast/${i + 1}`,
      component: path.resolve(
        "./src/templates/podcast/podcast-list-template.js",
      ),
      context: {
        limit: postsPerPage,
        skip: i * postsPerPage,
        numPages,
        currentPage: i + 1,
      },
    });
  });
}

async function createNotePages(graphql, actions) {
  const { createPage } = actions;
  const result = await graphql(`
    {
      allSanityNotes {
        edges {
          node {
            slug {
              current
            }
            age
            linkToiframe
            _rawBody
          }
        }
      }
    }
  `);

  // Generate pages based on the data
  result.data.allSanityNotes.edges.forEach(({ node }) => {
    const slug = node.slug.current;
    const note = node;
    createPage({
      path: `/notes/${slug}`,
      component: require.resolve("./src/templates/notes/notes.js"),
      context: {
        title: node.title,
        slug: slug,
        note: note,
      },
    });
  });
}

async function createTutorialsPages(graphql, actions) {
  const { createPage } = actions;
  const result = await graphql(`
    {
      allSanityTutorials {
        edges {
          node {
            slug {
              current
            }
            body
            title
          }
        }
      }
    }
  `);

  // Generate pages based on the data
  result.data.allSanityTutorials.edges.forEach(({ node }) => {
    const slug = node.slug.current;
    createPage({
      path: `/tutorials/${slug}`,
      component: require.resolve("./src/templates/tutorials/tutorials.js"),
      context: {
        post: node,
      },
    });
  });
}

// Keep in sync with RESERVED_EVENT_PATHS in studio/schemas/documents/page.js.
const RESERVED_EVENT_LANDING_SLUGS = new Set(["5across"]);

async function createEventLandingPages(graphql, actions, reporter) {
  const { createPage } = actions;
  const result = await graphql(`
    {
      allSanityPage {
        nodes {
          id
          slug {
            current
          }
        }
      }
    }
  `);

  if (result.errors) {
    reporter.warn(
      `Skipped event landing pages: ${result.errors
        .map((error) => error.message)
        .join(" ")}`,
    );
    return;
  }

  result.data.allSanityPage.nodes.forEach((node) => {
    const slug = node.slug?.current;
    if (!slug || RESERVED_EVENT_LANDING_SLUGS.has(slug.toLowerCase())) {
      reporter.warn(
        `Skipped an event landing page because its slug is missing or reserved (${slug || node.id}).`,
      );
      return;
    }

    createPage({
      path: `/events/${slug}/`,
      component: require.resolve("./src/templates/events/event-landing.js"),
      context: {
        id: node.id,
      },
    });
  });
}

// Optional Sanity fields are omitted from GraphQL until a published document
// actually has a value. Declaring them here lets /timeline query `description`
// and `priority` even when some events leave them blank. Image alt lives on
// the image field, not SanityImage, so it needs its own type. Changing this
// file requires restarting `yarn dev` in web/.
exports.createSchemaCustomization = ({ actions }) => {
  const { createTypes } = actions;
  createTypes(`
    type SanityTimelineEventImage {
      alt: String
      asset: SanityImageAsset
      hotspot: SanityImageHotspot
      crop: SanityImageCrop
    }
    type SanityTimelineEvent implements Node {
      _id: String
      date: Date @dateformat
      title: String
      description: String
      priority: Float
      image: SanityTimelineEventImage
    }
    type SanityIntroAlumniCarousel implements Node {
      _id: String!
      name: String
      jobTitle: String
      cohort: String
      order: Int
      image: SanityImage
    }
    type SanitySliderImage {
      active: Boolean
    }
    type SanityFellowshipPortfolio implements Node {
      status: String
    }
    type SanityEmailSignature implements Node {
      _id: String
      alt: String
      link: String
      image: SanityImage
    }
    type SanityBanner implements Node {
      enabled: Boolean
      link: SanityLink
    }
    type SanityLink {
      title: String
      url: String
      behavior: String
    }
  `);
};

exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createRedirect } = actions;
  //internal
  createRedirect({
    fromPath: `/5across`,
    toPath: `/events/5across/`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/5across/program`,
    toPath: `/program`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/5aprogram`,
    toPath: `/program`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/code`,
    toPath: `/learn/youth/code/`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/youth`,
    toPath: `/learn/youth/`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/woc`,
    toPath: `/notes/woc`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/applications/bootcamp`,
    toPath: `/bootcamp/apply/`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/vote`,
    toPath: `https://5across-vote.kyle-a09.workers.dev/`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  // Temporary shortcut only. Not a page, so it is not a permanent SEO redirect.
  createRedirect({
    fromPath: `/zoom`,
    toPath: ZOOM_ROOM_URL,
    isPermanent: false,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/zoom/`,
    toPath: ZOOM_ROOM_URL,
    isPermanent: false,
    force: true,
    redirectInBrowser: true,
  });

  //external
  createRedirect({
    fromPath: `https://awesomeincu.com/`,
    toPath: `/weekofcode`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/5across/vote`,
    toPath: `https://5across-vote.kyle-a09.workers.dev/`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `https://5across.org/vote`,
    toPath: `https://5across-vote.kyle-a09.workers.dev/`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `https://awesomeincu.com/*`,
    toPath: `/weekofcode`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `https://awesomeincu.com`,
    toPath: `/weekofcode`,
    isPermanent: true,
    force: true,
    redirectInBrowser: true,
  });

  const publishedSignature = await getEmailSignature({ graphql, reporter });
  const emailSignatureLink = publishedSignature?.link || EMAIL_SIGNATURE_LINK;
  reporter.info(`Email signature: redirecting to ${emailSignatureLink}`);
  createRedirect({
    fromPath: `/email-signature`,
    toPath: emailSignatureLink,
    isPermanent: false,
    force: true,
    redirectInBrowser: true,
  });
  createRedirect({
    fromPath: `/email-signature/`,
    toPath: emailSignatureLink,
    isPermanent: false,
    force: true,
    redirectInBrowser: true,
  });

  await createPodcastPages(graphql, actions);
  await createBlogPostPages(graphql, actions);
  await createNotePages(graphql, actions);
  await createTutorialsPages(graphql, actions);
  await createEventLandingPages(graphql, actions, reporter);
};

exports.onCreateNode = ({ node, actions, getNode }) => {
  const { createNodeField } = actions;
  if (node.internal.type === `MarkdownRemark`) {
    const value = createFilePath({ node, getNode });
    createNodeField({
      name: `slug`,
      node,
      value,
    });
  }
};

exports.onCreatePage = async ({ page, actions, reporter }) => {
  const { createPage, deletePage } = actions;
  const context = {
    ...page.context,
    currentDate: getCurrentDate(),
  };
  if (page.path === "/workspace/") {
    context.workspaceContent = await loadWorkspaceContent(reporter);
  }
  deletePage(page);
  createPage({
    ...page,
    context,
  });
};
exports.onCreateWebpackConfig = ({ stage, actions, getConfig }) => {
  const config = getConfig();
  const miniCssExtractPlugin = config.plugins.find(
    (plugin) => plugin.constructor.name === "MiniCssExtractPlugin",
  );
  if (miniCssExtractPlugin) {
    miniCssExtractPlugin.options.ignoreOrder = true;
  }
  actions.replaceWebpackConfig(config);
};
/**
 * Returns the current date in YYYY-MM-DD format
 */
function getCurrentDate() {
  const d = new Date();
  let month = (d.getMonth() + 1).toString();
  if (month.length < 2) {
    month = `0${month}`;
  }
  let day = d.getDate().toString();
  if (day.length < 2) {
    day = `0${day}`;
  }
  return `${d.getFullYear()}-${month}-${day}`;
}

exports.onPostBuild = async ({ graphql, reporter }) => {
  const emailSignature = await getEmailSignature({ graphql, reporter });
  // Gatsby compiles this file, so __dirname is not the web directory.
  const publicDir = path.join(process.cwd(), "public");
  const emailSignatureLink = emailSignature?.link || EMAIL_SIGNATURE_LINK;
  replaceEmailSignatureRedirect(publicDir, emailSignatureLink, reporter);
  const imageUrl = emailSignature?.image?.asset?.url;
  if (!imageUrl) {
    reporter.info(
      "Email signature banner: no Sanity image published; using the static fallback.",
    );
    return;
  }

  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to download banner (${response.status})`);
    }
    const destDir = path.join(publicDir, "images", "unlisted");
    fs.mkdirSync(destDir, { recursive: true });
    fs.writeFileSync(
      path.join(destDir, EMAIL_SIGNATURE_IMAGE),
      Buffer.from(await response.arrayBuffer()),
    );
    reporter.info("Email signature banner: wrote Sanity image to public URL.");
  } catch (error) {
    reporter.warn(`Email signature banner: ${error.message}`);
  }
};
