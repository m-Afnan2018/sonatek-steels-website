import Navbar from "@/components/common/Navbar/Navbar";
import Footer from "@/components/common/Footer/Footer";
import ScrollToTopOnRoute from "@/components/common/ScrollToTopOnRoute";
import { fetchNavbarSettings, fetchNavProducts } from "@/lib/liveData";

export default async function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Fetched on the server so the navbar renders with admin data from the
    // first paint, instead of flashing the hardcoded defaults.
    const [navbarSettings, navProducts] = await Promise.all([
        fetchNavbarSettings(),
        fetchNavProducts(),
    ]);

    return (
        <>
            <ScrollToTopOnRoute />
            <Navbar initialSettings={navbarSettings} initialProducts={navProducts} />
            {children}
            <Footer />
        </>
    );
}
