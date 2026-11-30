import FAQ from "@/components/homepage/FAQ";
import HeroSection from "@/components/homepage/HeroSection";
import LatestInsights from "@/components/homepage/LatestInsights";
import Process from "@/components/homepage/Process";
import Proof from "@/components/homepage/Proof";
import SectorsWeServe from "@/components/homepage/SectorsWeServe";
import ServiceExplorer from "@/components/homepage/ServiceExplorer";
import TalkToUs from "@/components/homepage/TalkToUs";

function UserHomePage() {
    return (
        <>
            <HeroSection />
            <ServiceExplorer />
            <Process />
            <Proof />
            <SectorsWeServe />
            <LatestInsights />
            <FAQ />
            <TalkToUs />
        </>
    );
}

export default UserHomePage;
