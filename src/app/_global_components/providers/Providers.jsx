"use client";
import "@/lib/installApiAuth";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { ProjectProvider } from "@/app/_global_components/contexts/projectsContext";
import SiteTrafficBeacon from "@/app/_global_components/SiteTrafficBeacon";

const LazyToastContainer = dynamic(() => import("./LazyToastContainer"), {
    ssr: false,
    loading: () => null,
});

export default function Providers({ children }) {
    return (
        <ProjectProvider>
            <Suspense fallback={null}>
                <SiteTrafficBeacon />
            </Suspense>
            {children}
            <LazyToastContainer />
        </ProjectProvider>
    );
}
