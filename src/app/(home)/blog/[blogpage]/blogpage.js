import CommonHeaderBanner from "../../components/common/commonheaderbanner";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import BlogSidebar from "../../components/common/BlogSidebar";
import { getBlogAuthorDisplayName } from "../../components/common/blogAuthor";
import BlogFaqSection from "../../components/common/BlogFaqSection";
import LeadFormPopupTrigger from "../../components/_homecomponents/LeadFormPopupTrigger";
import "../../components/common/common.css";
import detailStyles from "./blogpage.module.css";
import {
  buildToc,
  demoteBodyH1ToH2,
  wrapTablesInHtml,
} from "./blogBodyUtils";
import { BlogEnquirySidebar, BlogTocInteractive } from "./BlogClientIslands";

const RELATED_BLOGS_SOCIAL = [
  {
    id: "fb",
    href: "https://www.facebook.com/mypropertyfact1/",
    label: "My Property Fact on Facebook",
    Icon: FaFacebookF,
  },
  {
    id: "ig",
    href: "https://www.instagram.com/my.property.fact/",
    label: "My Property Fact on Instagram",
    Icon: FaInstagram,
  },
  {
    id: "li",
    href: "https://www.linkedin.com/company/my-property-fact/",
    label: "My Property Fact on LinkedIn",
    Icon: FaLinkedinIn,
  },
  {
    id: "yt",
    href: "https://www.youtube.com/@my.propertyfact/",
    label: "My Property Fact on YouTube",
    Icon: FaYoutube,
  },
];

export default function BlogDetail({
  blogDetail,
  sidebarRecentPosts = [],
}) {
  const blogTitle = String(blogDetail?.blogTitle || "").replace(/\u00A0/g, " ");
  const rawBodyHtml = demoteBodyH1ToH2(blogDetail?.blogDescription || "");
  const { html: withToc, toc } = buildToc(rawBodyHtml);
  const safeBodyHtml = wrapTablesInHtml(withToc);

  const rawFaqList =
    blogDetail?.blogFaqList ??
    blogDetail?.faqs ??
    blogDetail?.faqList ??
    blogDetail?.data?.blogFaqList ??
    blogDetail?.data?.faqs ??
    blogDetail?.blogFaqList?.list ??
    [];
  const faqItems = (Array.isArray(rawFaqList) ? rawFaqList : [])
    .map((item) => ({
      q: item.question ?? item.q ?? item.faqQuestion ?? "",
      a: item.answer ?? item.a ?? item.faqAnswer ?? "",
    }))
    .filter((item) => (item.q || "").trim() && (item.a || "").trim());

  const blogHeroImageAlt = blogTitle?.trim()
    ? `${blogTitle.trim()} — blog featured image on My Property Fact`
    : "Blog featured image on My Property Fact";
  const authorLine = getBlogAuthorDisplayName(blogDetail, "My Property Fact");
  const publishedLine = blogDetail?.createdAt
    ? new Date(blogDetail.createdAt).toLocaleString("en-US", { dateStyle: "long" })
    : "";

  const slimRecentPosts = (Array.isArray(sidebarRecentPosts) ? sidebarRecentPosts : []).map(
    (b) => ({
      id: b?.id,
      slugUrl: b?.slugUrl,
      blogTitle: b?.blogTitle,
      blogImage: b?.blogImage,
      createdAt: b?.createdAt,
    }),
  );

  return (
    <div className={detailStyles.blogDetailWrap}>
      <CommonHeaderBanner
        image={"builder-banner.jpg"}
        headerText={"Blog-Detail"}
        pageName={blogTitle}
        firstPage={"Blog"}
      />
      <div
        className={`container ${detailStyles.blogDetailContainer} ${detailStyles.blogDetailMainPad}`}
      >
        <div className={`row g-4 ${detailStyles.blogDetailRow}`}>
          {/* CENTER first in DOM so <h1> is the first heading */}
          <article
            className={`col-12 col-lg-6 order-1 order-lg-2 ${detailStyles.articleCol}`}
          >
            {blogDetail?.blogImage && (
              <div className={detailStyles.articleImageWrap}>
                <img
                  src={`${process.env.NEXT_PUBLIC_IMAGE_URL}blog/${blogDetail.blogImage}`}
                  alt={blogHeroImageAlt}
                  title={blogHeroImageAlt}
                  className="img-fluid"
                  width={1200}
                  height={648}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            )}

            <h1 className={detailStyles.articleTitle}>
              {(blogDetail?.blogH1?.trim() || blogDetail?.blogTitle || "").replace(/\u00A0/g, " ")}
            </h1>
            <p className={detailStyles.articleByline}>
              By <span className={detailStyles.articleBylineName}>{authorLine}</span>
              {publishedLine ? (
                <>
                  <span className={detailStyles.articleBylineSep} aria-hidden>
                    {" "}
                    ·{" "}
                  </span>
                  <time
                    dateTime={
                      blogDetail?.createdAt
                        ? new Date(blogDetail.createdAt).toISOString()
                        : undefined
                    }
                  >
                    {publishedLine}
                  </time>
                </>
              ) : null}
            </p>

            <BlogTocInteractive toc={toc} />

            <div className={detailStyles.articleContent}>
              <div
                className={detailStyles.contentCard}
                dangerouslySetInnerHTML={{ __html: safeBodyHtml }}
              />
            </div>
          </article>

          {/* LEFT rail — Related Blogs */}
          <aside
            className={`col-12 col-lg-3 order-2 order-lg-1 ${detailStyles.leftRailCol}`}
          >
            <div className={detailStyles.stickyRail}>
              <div className={`${detailStyles.sidebarCard} ${detailStyles.relatedBlogsCard}`}>
                <div className={detailStyles.sidebarCardTitle}>Related Blogs</div>
                <BlogSidebar
                  showSearch={false}
                  showRecentPosts={true}
                  showRecentTitle={false}
                  showLatestProperty={false}
                  initialRecentPosts={slimRecentPosts}
                  excludeSlug={blogDetail?.slugUrl || ""}
                />

                <div
                  className={detailStyles.relatedBlogsSocial}
                  role="navigation"
                  aria-label="My Property Fact on social media"
                >
                  {RELATED_BLOGS_SOCIAL.map(({ id, href, label, Icon }) => (
                    <Link
                      key={id}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={detailStyles.relatedBlogsSocialLink}
                      title={label}
                      aria-label={label}
                    >
                      <Icon aria-hidden className={detailStyles.relatedBlogsSocialIcon} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT rail — Lead form + tags */}
          <aside
            className={`col-12 col-lg-3 order-3 order-lg-3 ${detailStyles.rightRailCol}`}
          >
            <BlogEnquirySidebar
              blogTitle={blogTitle}
              blogKeywords={blogDetail?.blogKeywords || ""}
            />
          </aside>
        </div>
      </div>

      <BlogFaqSection
        faqItems={faqItems}
        subtitle="Find answers to common questions about property types, filters, and coverage on My Property Fact across India."
      />
      <LeadFormPopupTrigger />
    </div>
  );
}
