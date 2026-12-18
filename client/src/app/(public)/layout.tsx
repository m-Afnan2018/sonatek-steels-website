import Navbar from "@/components/common/Navbar/Navbar";
import Footer from "@/components/common/Footer/Footer";
import ScrollToTopOnRoute from "@/components/common/ScrollToTopOnRoute";
import { fetchNavbarSettings, fetchNavProducts, fetchTheme } from "@/lib/liveData";
import { themeToCss } from "@/lib/brandTheme";

export default async function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Fetched on the server so the navbar renders with admin data from the
    // first paint, instead of flashing the hardcoded defaults.
    const [navbarSettings, navProducts, theme] = await Promise.all([
        fetchNavbarSettings(),
        fetchNavProducts(),
        fetchTheme(),
    ]);

    return (
        <>
            {/* Admin → Theme: brand colour, text colour and fonts. themeToCss
                only emits validated hex colours and known font stacks. */}
            <style dangerouslySetInnerHTML={{ __html: themeToCss(theme) }} />
            <ScrollToTopOnRoute />
            <Navbar initialSettings={navbarSettings} initialProducts={navProducts} />
            {children}
            <Footer />
        </>
    );
}
