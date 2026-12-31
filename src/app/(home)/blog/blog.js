"use client";

import dynamic from "next/dynamic";
import styles from "./page.module.css";
import CommonHeaderBanner from "../components/common/commonheaderbanner";
import { useLayoutEffect, useEffect, useState } from "react";
import { Pagination, Stack } from "@mui/material";
import BlogListItem from "../components/common/BlogListItem";
import BlogSidebar from "../components/common/BlogSidebar";
import { BLOG_LISTING_FAQ_ITEMS } from "./blogFaqItems";
import { useRouter } from "next/navigation";

const BlogFaqSection = dynamic(() => import("../components/common/BlogFaqSection"), {
  ssr: true,
});
const SocialFeedsOfMPF = dynamic(
  () => import("../components/_homecomponents/SocialFeedsOfMPF"),
  { ssr: false, loading: () => <section style={{ minHeight: 320 }} aria-busy="true" /> },
);
const PopularCitiesSection = dynamic(
  () => import("../components/home/popular-cities/PopularCitiesSection"),
  { ssr: true },
);
const LeadFormPopupTrigger = dynamic(
  () => import("../components/_homecomponents/LeadFormPopupTrigger"),
  { ssr: false, loading: () => null },
);

export default function Blog({
  initialBlogs = [],
  initialPageIndex = 0,
  totalPages = 1,
  sidebarRecentPosts = [],
  sidebarLatestProject = null,
}) {
  const router = useRouter();
  const [blogsList, setBlogsList] = useState(initialBlogs);
  /** Match MUI Pagination (1-based) */
  const [page, setPage] = useState(initialPageIndex + 1);
  const [pageCount, setPageCount] = useState(totalPages);

  const [isLgUp, setIsLgUp] = useState(false);

  const faqItems = BLOG_LISTING_FAQ_ITEMS;

  useEffect(() => {
    setBlogsList(initialBlogs);
    setPage(initialPageIndex + 1);
    setPageCount(totalPages);
  }, [initialBlogs, initialPageIndex, totalPages]);

  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 992px)");
    const sync = () => setIsLgUp(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const handlePageChange = (event, value) => {
    event.preventDefault();
    setPage(value);
    const next = Math.max(1, value);
    router.push(next <= 1 ? "/blog" : `/blog?page=${next}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <CommonHeaderBanner
        image={"blog-banner.jpg"}
        headerText={"Blog"}
        pageName={"Blog"}
      />
      {!isLgUp && (
        <div className="container my-3">
          <BlogSidebar
            showSearch={true}
            showRecentPosts={false}
            showLatestProperty={false}
            openBlogLinksInNewTab={true}
            initialRecentPosts={sidebarRecentPosts}
            initialLatestProject={sidebarLatestProject}
          />
        </div>
      )}
      <section
        className={`container my-3 my-lg-5 ${styles.blogSectionWrap}`}
        aria-labelledby="investor-education-blog-heading"
      >
        <h2
          id="investor-education-blog-heading"
          className={`${styles.blogPageSectionHeading} mb-3 mb-md-4 mt-3`}
        >
          Investor Education Blog
        </h2>
        <div className={`row gy-4 ${styles.blogContentRow}`}>
          <div className="col-lg-8 align-items-center">
            {(blogsList || []).map((blog, index) => (
              <BlogListItem
                key={blog?.slugUrl ?? blog?.id ?? index}
                blog={blog}
                openInNewTab={true}
              />
            ))}
            <div className="d-flex justify-content-center align-items-center my-5">
              <Stack spacing={2}>
                <Pagination
                  count={pageCount}
                  page={page}
                  variant="outlined"
                  shape="rounded"
                  boundaryCount={1}
                  siblingCount={1}
                  className="blog-pagination"
                  onChange={handlePageChange}
                />
              </Stack>
            </div>
          </div>
          {isLgUp && (
            <div className={`col-lg-4 ${styles.blogSidebarCol}`}>
              <div className={styles.blogRightSticky}>
                <BlogSidebar
                  openBlogLinksInNewTab={true}
                  initialRecentPosts={sidebarRecentPosts}
                  initialLatestProject={sidebarLatestProject}
                />
              </div>
            </div>
          )}
        </div>
      </section>
      {!isLgUp && (
        <div className="container my-4 blog-mobile-sidebar-wrap">
          <BlogSidebar
            showSearch={false}
            showRecentPosts={true}
            showLatestProperty={true}
            openBlogLinksInNewTab={true}
            initialRecentPosts={sidebarRecentPosts}
            initialLatestProject={sidebarLatestProject}
          />
        </div>
      )}
      <BlogFaqSection faqItems={faqItems} />
      <SocialFeedsOfMPF />
      <PopularCitiesSection />
      <LeadFormPopupTrigger />
    </>
  );
}
