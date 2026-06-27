// PATH: client/src/App.jsx
import { GoogleOAuthProvider } from "@react-oauth/google";
import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import Root from "./component/Root/Root.jsx";
import Home from "./component/home/Home.jsx";
import SubHome from "./component/home/SuBHome.jsx";
import BlogDetail from "./component/Blog/BlogDetail";

import "./index.css";

import {
  checkAuthAsync,
  selectUserChecked,
  setLoggedInUser,
  setUserChecked,
} from "./component/UserLogin/authSlice.js";
import { WishlistProvider } from "./context/WishlistContext";
import EInvitesProvider from "./context/EInvitesContext";
import FAQPage from "./component/Support/FAQPage.jsx";
import SupportPage from "./component/Support/SupportPage.jsx";
import TestBooking from "./screens/TestBooking.jsx";
import PrivacyPolicy from "./screens/PrivacyPolicy.jsx";
import TermsAndConditions from "./screens/TermsAndConditions.jsx";
import CancellationPolicy from "./screens/CancellationPolicy.jsx";

/* -------------------- Lazy Imports -------------------- */
const Protected = lazy(() => import("./component/Root/Protected.jsx"));
const AdminProtected = lazy(() => import("./component/Root/AdminProtected.jsx"));
const VendorProtected = lazy(() => import("./component/Root/VendorProtected.jsx"));
const VenueProtected = lazy(() => import("./component/Root/VenueProtected.jsx"));
const VendorVenueProtected = lazy(() => import("./component/Root/VendorVenueProtected.jsx"));

const SearchResults = lazy(() => import("../src/component/SearchBar/Search.jsx"));
const SearchComponent = lazy(() => import("../src/component/SearchBar/Search.jsx"));
const Allcategory = lazy(() => import("./component/SearchBar/allcity/allcategory.jsx"));

const UserDashboard = lazy(() => import("./component/UserDashboard/UserDashboard.jsx"));
const AdminDashboard = lazy(() => import("./component/AdminDashboard/AdminDashboard.jsx"));
const UnifiedDashboard = lazy(() => import("./component/UnifiedDashboard/UnifiedDashboard"));
const SponsorDashboard = lazy(() => import('./component/Sponsers/SponsorDashboard.jsx'));

const BudgetManager = lazy(() => import("./component/Weddingplanner/Budget.jsx"));
const GuestListManager = lazy(() => import("./component/Weddingplanner/GuestManager.jsx"));
const CollaborativeEventDashboard = lazy(() => import("./component/Weddingplanner/TaskDashboard.jsx"));
const EventChecklist = lazy(() => import("./component/Weddingplanner/Checklist.jsx"));
const RSVPPage = lazy(() => import("./component/Weddingplanner/Rsvp.jsx"));
const SharedTaskView = lazy(() => import("./component/Weddingplanner/SharedTaskView.jsx"));
const PriceEstimator = lazy(() => import("./screens/PriceEstimator.jsx"));

const PricingTable = lazy(() => import("./component/pricing plans/pricingplans.jsx"));
const CoordinationServices = lazy(() => import("./component/pricing plans/CoordinationServices.jsx"));
const Packages = lazy(() => import('./component/pricing plans/EventPackage.jsx'));
const EnhancedCustomPackage = lazy(() => import('./component/pricing plans/EnhancedCustomPackage.jsx'));
const BookingConfirmation = lazy(() => import('./component/pricing plans/BookingConfirmation.jsx'));
const BookingForm = lazy(() => import("./component/pricing plans/Bookingform.jsx"));
const PreDesignedPackages = lazy(() => import("./component/pricing plans/PreDesignedPackages.jsx"));
const PackageDetails = lazy(() => import("./component/pricing plans/PackageDetails.jsx"));
const SpecificVenuePage = lazy(() => import("./component/pricing plans/SpecificVenuePage.jsx"));

// New Social E-Invites Setup
const FeedPage = lazy(() => import("./screens/einvites/FeedPage.jsx"));
const CreatePostPage = lazy(() => import("./screens/einvites/CreatePostPage.jsx"));
const PostDetailPage = lazy(() => import("./screens/einvites/PostDetailPage.jsx"));
const ChatPage = lazy(() => import("./screens/einvites/ChatPage.jsx"));
const NotificationsPage = lazy(() => import("./screens/einvites/NotificationsPage.jsx"));

const Userlogin = lazy(() => import("./component/UserLogin/userlogin.jsx"));
const ForgotPassword = lazy(() => import("./component/UserLogin/ForgotPass.jsx"));
const ForgotPasswordCommon = lazy(() => import("./component/common/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./component/UserLogin/ResetPass.jsx"));
const VendorLogin = lazy(() => import("./component/VendorLogin/vendorlogin.jsx"));
const VendorRegistration = lazy(() => import("./component/VendorRegistration/VendorRegistration.jsx"));
const VendorRegistrationSuccess = lazy(() => import("./component/VendorRegistration/VendorRegistrationSuccess.jsx"));
const VendorClaim = lazy(() => import('./component/VendorLogin/VendorClaim.jsx'));
const VenueLogin = lazy(() => import("./component/VenueLogin/VenueLogin.jsx"));
const VenueRegistration = lazy(() => import("./component/VenueRegistration/VenueRegistration.jsx"));
const VenueRegistrationSuccess = lazy(() => import("./component/VenueRegistration/VenueRegistrationSuccess.jsx"));
const VenueClaim = lazy(() => import('./component/VenueLogin/VenueClaim.jsx'));
const AdminLogin = lazy(() => import("./component/AdminLogin/AdminLogin.jsx"));
const AdminRegistration = lazy(() => import("./component/AdminLogin/AdminRegistration.jsx"));
const AdminForgotPassword = lazy(() => import("./component/AdminLogin/AdminForgotPassword.jsx"));
const AdminVenueAvailability = lazy(() => import("./screens/admin/AdminVenueAvailability.jsx"));
const VendorQRVenueManagement = lazy(() => import("./screens/vendor/VendorQRVenueManagement.jsx"));

const Venue = lazy(() => import("./component/Venue/Venue.jsx"));
const VenueDetails = lazy(() => import("./component/Booking/VenueDetails/VenueDetails.jsx"));
const Vendors = lazy(() => import("./component/Vendors/Vendors.jsx"));
const VendorDetails = lazy(() => import("./component/Booking/VendorsDetails/VendorsDetails.jsx"));
const VendorCategory = lazy(() => import("./component/Booking/VendorsDetails/VendorCategory.jsx"));
const VendorComparePage = lazy(() => import("./screens/VendorComparePage.jsx"));
const Blogs = lazy(() => import("./component/Blog/blogsection.jsx"));
const Testimonials = lazy(() => import("./component/Testimonials/testimonials.jsx"));
const WishlistPage = lazy(() => import("./screens/WishlistPage.jsx"));
const VIPLandingPage = lazy(() => import("./screens/VIPLandingPage.jsx"));
const ErrorElement = lazy(() => import("./screens/Errorpage/ErrorElement.jsx"));
const Profile = lazy(() => import("./component/Navbar/myprofile.jsx"));
const GalleryLayout = lazy(() => import("./component/photo/GalleryLayout.jsx"));
const ThemeDetails = lazy(() => import("./component/Cards/themes.jsx"));
const Menu = lazy(() => import("./component/Menue/Menu.jsx"));

const MasqueradeProm = lazy(() => import("./component/PromNight/PromNight.jsx"));
const StartupGrind = lazy(() => import("./component/OtherEvents/Diamonds.jsx"));
const AssociatedEvents = lazy(() => import("./component/OtherEvents/Events.jsx"));
const StudentAmbassadorProgram = lazy(() => import("./component/Referral/StudentAmbassador.jsx"));
const SponsorConnect = lazy(() => import('./component/Sponsers/EventDashboard.jsx'));
const PublicSponsorProfile = lazy(() => import('./component/Sponsers/PublicSponsorProfile.jsx'));
const PublicOrganizerProfile = lazy(() => import('./component/UserDashboard/PublicOrganizerProfile.jsx'));
const DreamSponsorFeature = lazy(() => import("./component/Event/EventDashboard.jsx"));
const EventPage = lazy(() => import("./component/Event/EventPage.jsx"));
const Questionnaire = lazy(() => import("./component/Questionaire/Questionaire.jsx"));

const InvitationStore = lazy(() => import("./component/Vendors/InviteGifts/IG.jsx"));
const InviteVendor = lazy(() => import("./component/Vendors/InviteStore/Invite.jsx"));
const DetailsPage = lazy(() => import("./component/Vendors/InviteGifts/Detail.jsx"));
const PaymentPage = lazy(() => import("./component/Vendors/InviteGifts/Payment.jsx"));
const SmartPlan = lazy(() => import('./screens/SmartPlan.jsx'));

const LoadingFallback = () => (
  <div style={{ minHeight: "100vh", backgroundColor: "#ffffff" }} />
);

const SuspenseWrapper = ({ children }) => (
  <Suspense fallback={<LoadingFallback />}>{children}</Suspense>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    errorElement: <SuspenseWrapper><ErrorElement /></SuspenseWrapper>,
    children: [
      { path: "/", element: <SubHome /> },
      { path: "/Home", element: <Home /> },
      { path: "/faq", element: <SuspenseWrapper><FAQPage /></SuspenseWrapper> },
      { path: "/privacy-policy", element: <SuspenseWrapper><PrivacyPolicy /></SuspenseWrapper> },
      { path: "/terms", element: <SuspenseWrapper><TermsAndConditions /></SuspenseWrapper> },
      { path: "/cancellation-policy", element: <SuspenseWrapper><CancellationPolicy /></SuspenseWrapper> },
      { path: "/support", element: <SuspenseWrapper><SupportPage /></SuspenseWrapper> },
      { path: "/promnight", element: <SuspenseWrapper><MasqueradeProm /></SuspenseWrapper> },
      { path: "/sponserconnect", element: <SuspenseWrapper><SponsorConnect /></SuspenseWrapper> },
      { path: "/sponserdashboard", element: <SuspenseWrapper><SponsorDashboard /></SuspenseWrapper> },
      { path: "/profile", element: <SuspenseWrapper><Profile /></SuspenseWrapper> },
      { path: "/search", element: <SuspenseWrapper><SearchComponent /></SuspenseWrapper> },
      { path: "/guestmanager", element: <SuspenseWrapper><Protected><GuestListManager /></Protected></SuspenseWrapper> },
      { path: "/guest/:id", element: <SuspenseWrapper><RSVPPage /></SuspenseWrapper> },
      { path: "/budgetplanner", element: <SuspenseWrapper><Protected><BudgetManager /></Protected></SuspenseWrapper> },
      { path: "/event-planning-services", element: <SuspenseWrapper><PricingTable /></SuspenseWrapper> },
      { path: "/event-planning", element: <SuspenseWrapper><PricingTable /></SuspenseWrapper> },
      { path: "/coordination-services", element: <SuspenseWrapper><CoordinationServices /></SuspenseWrapper> },
      { path: "/collaboration-tool", element: <SuspenseWrapper><Protected><CollaborativeEventDashboard /></Protected></SuspenseWrapper> },
      { path: "/event-dashboard", element: <SuspenseWrapper><DreamSponsorFeature /></SuspenseWrapper> },
      { path: "/event-checklist", element: <SuspenseWrapper><Protected><EventChecklist /></Protected></SuspenseWrapper> },
      { path: "/events/:eventSlug", element: <SuspenseWrapper><EventPage /></SuspenseWrapper> },
      { path: "/price-estimator", element: <SuspenseWrapper><PriceEstimator /></SuspenseWrapper> },
      { path: "/task/:taskId", element: <SuspenseWrapper><SharedTaskView /></SuspenseWrapper> },
      { path: "/best-event-planning-services", element: <SuspenseWrapper><AssociatedEvents /></SuspenseWrapper> },
      { path: "/startup-grind", element: <SuspenseWrapper><StartupGrind /></SuspenseWrapper> },
      { path: "/studentambassador", element: <SuspenseWrapper><StudentAmbassadorProgram /></SuspenseWrapper> },
      { path: "/wishlist", element: <SuspenseWrapper><WishlistPage /></SuspenseWrapper> },
      { path: "/vip", element: <SuspenseWrapper><VIPLandingPage /></SuspenseWrapper> },
      { path: "/vip-pass", element: <SuspenseWrapper><VIPLandingPage /></SuspenseWrapper> },
      { path: "/event-venues", element: <SuspenseWrapper><Venue /></SuspenseWrapper> },
      { path: "/event-venues/:city", element: <SuspenseWrapper><Venue /></SuspenseWrapper> },
      { path: "/menu", element: <SuspenseWrapper><Menu /></SuspenseWrapper> },
      { path: "/vendors", element: <SuspenseWrapper><Vendors /></SuspenseWrapper> },
      { path: "/vendors/compare", element: <SuspenseWrapper><VendorComparePage /></SuspenseWrapper> },
      { path: "/signup", element: <SuspenseWrapper><VendorRegistration /></SuspenseWrapper> },
      { path: "/blogs", element: <SuspenseWrapper><Blogs /></SuspenseWrapper> },
      { path: "/blogs/:slug", element: <SuspenseWrapper><BlogDetail /></SuspenseWrapper> },
      { path: "/payment", element: <SuspenseWrapper><PaymentPage /></SuspenseWrapper> },
      { path: "/user-dashboard", element: <SuspenseWrapper><Protected><UserDashboard /></Protected></SuspenseWrapper> },
      { path: "/admin/dashboard", element: <SuspenseWrapper><AdminProtected><AdminDashboard /></AdminProtected></SuspenseWrapper> },
      { path: "/admin/venue-availability", element: <SuspenseWrapper><AdminProtected><AdminVenueAvailability /></AdminProtected></SuspenseWrapper> },
      { path: "/admin/login", element: <SuspenseWrapper><AdminLogin /></SuspenseWrapper> },
      { path: "/admin/register", element: <SuspenseWrapper><AdminRegistration /></SuspenseWrapper> },
      { path: "/userlogin", element: <SuspenseWrapper><Userlogin /></SuspenseWrapper> },
      { path: "/vendorlogin", element: <SuspenseWrapper><VendorLogin /></SuspenseWrapper> },
      { path: "/vendor-dashboard", element: <SuspenseWrapper><VendorVenueProtected><UnifiedDashboard /></VendorVenueProtected></SuspenseWrapper> },
      { path: "/forgotpassword", element: <SuspenseWrapper><ForgotPassword /></SuspenseWrapper> },
      { path: "/forgot-password", element: <SuspenseWrapper><ForgotPasswordCommon /></SuspenseWrapper> },
      { path: "/admin-forgot-password", element: <SuspenseWrapper><AdminForgotPassword /></SuspenseWrapper> },
      { path: "/resetPassword", element: <SuspenseWrapper><ResetPassword /></SuspenseWrapper> },
      { path: "/Cities/Categories", element: <SuspenseWrapper><Allcategory /></SuspenseWrapper> },
      { path: "/detail", element: <SuspenseWrapper><DetailsPage /></SuspenseWrapper> },
      { path: "/testimonials", element: <SuspenseWrapper><Testimonials /></SuspenseWrapper> },
      { path: "/invite", element: <SuspenseWrapper><InvitationStore /></SuspenseWrapper> },
      { path: "/invitevendor", element: <SuspenseWrapper><InviteVendor /></SuspenseWrapper> },
      { path: "/event-planner", element: <SuspenseWrapper><Protected><Questionnaire /></Protected></SuspenseWrapper> },
      { path: "/:city/:vendorType", element: <SuspenseWrapper><SearchResults /></SuspenseWrapper> },
      { path: "/event-venue/:id", element: <SuspenseWrapper><VenueDetails /></SuspenseWrapper> },
      { path: "/vendors/:category", element: <SuspenseWrapper><VendorCategory /></SuspenseWrapper> },
      { path: "/vendors/:category/:id", element: <SuspenseWrapper><VendorDetails /></SuspenseWrapper> },
      
      { path: "/gallery-layout/:id", element: <SuspenseWrapper><GalleryLayout /></SuspenseWrapper> },
      { path: "/event-packages", element: <SuspenseWrapper><Packages /></SuspenseWrapper> },
      { path: "/customize-package", element: <SuspenseWrapper><EnhancedCustomPackage /></SuspenseWrapper> },
      { path: "/booking-confirmation", element: <SuspenseWrapper><BookingConfirmation /></SuspenseWrapper> },
      { path: "/pricingplans", element: <SuspenseWrapper><BookingForm /></SuspenseWrapper> },
      { path: "/pricing-plans", element: <SuspenseWrapper><PreDesignedPackages /></SuspenseWrapper> },
      { path: "/package/:id", element: <SuspenseWrapper><PackageDetails /></SuspenseWrapper> },
      { path: "/smart-plan", element: <SuspenseWrapper><SmartPlan /></SuspenseWrapper> },

      {
        path: "/e-invites",
        element: (
          <SuspenseWrapper>
            <EInvitesProvider>
              <FeedPage />
            </EInvitesProvider>
          </SuspenseWrapper>
        ),
      },
      {
        path: "/e-invites/create",
        element: (
          <SuspenseWrapper>
            <Protected>
              <EInvitesProvider>
                <CreatePostPage />
              </EInvitesProvider>
            </Protected>
          </SuspenseWrapper>
        ),
      },
      {
        path: "/e-invites/post/:id",
        element: (
          <SuspenseWrapper>
            <EInvitesProvider>
              <PostDetailPage />
            </EInvitesProvider>
          </SuspenseWrapper>
        ),
      },
      {
        path: "/e-invites/chat",
        element: (
          <SuspenseWrapper>
            <Protected>
              <EInvitesProvider>
                <ChatPage />
              </EInvitesProvider>
            </Protected>
          </SuspenseWrapper>
        ),
      },
      {
        path: "/e-invites/chat/:chatId",
        element: (
          <SuspenseWrapper>
            <Protected>
              <EInvitesProvider>
                <ChatPage />
              </EInvitesProvider>
            </Protected>
          </SuspenseWrapper>
        ),
      },
      {
        path: "/e-invites/notifications",
        element: (
          <SuspenseWrapper>
            <Protected>
              <EInvitesProvider>
                <NotificationsPage />
              </EInvitesProvider>
            </Protected>
          </SuspenseWrapper>
        ),
      },

      { path: "/vendor-claim", element: <SuspenseWrapper><VendorClaim /></SuspenseWrapper> },
      { path: "/vendor-registration", element: <SuspenseWrapper><VendorRegistration /></SuspenseWrapper> },
      { path: "/vendor-registration-success", element: <SuspenseWrapper><VendorRegistrationSuccess /></SuspenseWrapper> },
      { path: "/dashboard", element: <SuspenseWrapper><Protected><UnifiedDashboard /></Protected></SuspenseWrapper> },
      { path: "/venue-login", element: <SuspenseWrapper><VenueLogin /></SuspenseWrapper> },
      { path: "/venue-registration", element: <SuspenseWrapper><VenueRegistration /></SuspenseWrapper> },
      { path: "/venue-registration-success", element: <SuspenseWrapper><VenueRegistrationSuccess /></SuspenseWrapper> },
      { path: "/venue-claim", element: <SuspenseWrapper><VenueClaim /></SuspenseWrapper> },
      { path: "/venue-dashboard", element: <SuspenseWrapper><VendorVenueProtected><UnifiedDashboard /></VendorVenueProtected></SuspenseWrapper> },
      { path: "/unified-dashboard", element: <SuspenseWrapper><VendorVenueProtected><UnifiedDashboard /></VendorVenueProtected></SuspenseWrapper> },
      { path: "/vendor/qr-venues", element: <SuspenseWrapper><VendorVenueProtected><VendorQRVenueManagement /></VendorVenueProtected></SuspenseWrapper> },
      { path: "/organizer/dashboard", element: <SuspenseWrapper><Protected><SponsorConnect /></Protected></SuspenseWrapper> },
      { path: "/sponsor/dashboard", element: <SuspenseWrapper><Protected><SponsorDashboard /></Protected></SuspenseWrapper> },
      { path: "/sponsor/public/:profileId", element: <SuspenseWrapper><PublicSponsorProfile /></SuspenseWrapper> },
      { path: "/organizer/public/:profileId", element: <SuspenseWrapper><PublicOrganizerProfile /></SuspenseWrapper> },
      { path: "/test-booking", element: <SuspenseWrapper><TestBooking /></SuspenseWrapper> },

      // SEO aliases
      { path: "/wedding-venues", element: <SuspenseWrapper><Venue /></SuspenseWrapper> },
      { path: "/wedding-venues/:city", element: <SuspenseWrapper><Venue /></SuspenseWrapper> },
      { path: "/wedding-planning-services", element: <SuspenseWrapper><PricingTable /></SuspenseWrapper> },

      { path: "/venue/:venueSlug", element: <SuspenseWrapper><SpecificVenuePage /></SuspenseWrapper> },
      { path: "/themes/:themeId", element: <SuspenseWrapper><ThemeDetails /></SuspenseWrapper> },
    ],
  },
]);

function App() {
  const dispatch = useDispatch();
  const userChecked = useSelector(selectUserChecked);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        if (userData?.token) {
          dispatch(setLoggedInUser(userData));
          dispatch(checkAuthAsync());
        } else {
          localStorage.removeItem("user");
        }
      } catch {
        localStorage.removeItem("user");
      }
    }
    dispatch(setUserChecked(true));
  }, [dispatch]);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <WishlistProvider>
        <div className="App">
          {/* FIXED: Single router tree instantiation layout prevents repeating cycles entirely */}
          <RouterProvider router={router} />
          {userChecked && <Toaster />}
        </div>
      </WishlistProvider>
    </GoogleOAuthProvider>
  );
}

export default App;