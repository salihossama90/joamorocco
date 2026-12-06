import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Logo from "./Nav-Logo-Footer/Logo/Logo";
import Navbar from "./Nav-Logo-Footer/Navbar/Navbar";
import Footer from "./Nav-Logo-Footer/Footer/Footer";
import { Explore } from "./Pages/Home/HomePage";
import ScrollToTop from "./ScrollToTop";
import { ToastProvider } from "./Components/Toast/ToastProvider";
import ActionBar from "./Components/ActionBar/ActionBar";
import "./App.css";
import "./Components/Design/Design.css";
import "./Components/Design/AppPages.css";
import "./Components/Design/Palette.css";
import "./Components/Design/Typography.css";

// Per-route document titles (SEO + tab clarity in an SPA)
const TITLES = {
	"/": "JOA Morocco — Private Guided Tours of Morocco",
	"/kingdom-of-morocco": "The Kingdom of Morocco Tour · 11 Days Private | JOA Morocco",
	"/desert": "Sahara Dreams · 9-Day Private Desert Tour | JOA Morocco",
	"/book": "Book Your Private Tour | JOA Morocco",
	"/about": "About Us | JOA Morocco",
	"/contact": "Contact | JOA Morocco",
	"/find-booking": "Find Your Booking | JOA Morocco",
	"/review": "Review Your Trip | JOA Morocco",
	"/admin": "Reviews · Admin | JOA Morocco",
	"/terms": "Terms & Conditions | JOA Morocco",
	"/privacy": "Privacy Policy | JOA Morocco",
};

function App() {
	const { pathname, search } = useLocation();
	// Every page uses the homepage design system (DESIGN.md): its header and
	// footer. The trips band closes the tour, About and Contact pages; the
	// booking, lookup and legal pages end straight at the footer.
	const showTrips = ["/kingdom-of-morocco", "/desert", "/about", "/contact"].includes(pathname);

	useEffect(() => {
		// Contact opened from "Plan My Trip" or "Free consultation" reads as the planning page
		const planning = pathname === "/contact" && ["custom", "consultation"].includes(new URLSearchParams(search).get("topic"));
		document.title = planning ? "Plan Your Trip | JOA Morocco" : TITLES[pathname] || TITLES["/"];
	}, [pathname, search]);

	return (
		<ToastProvider>
			<div className="App">
				<ScrollToTop />
				<div className="header">
					<Logo />
					<Navbar home />
				</div>
				<Outlet />
				{showTrips && (
					<div className="home home--band">
						{/* Same trips section as the homepage */}
						<Explore />
					</div>
				)}
				<Footer variant="home" />
				<ActionBar />
			</div>
		</ToastProvider>
	);
}

export default App;
