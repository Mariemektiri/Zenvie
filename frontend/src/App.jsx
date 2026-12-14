import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./styles/global.scss";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import ScrollToTop from "./components/scrollToTop/ScrollToTop";
import RequireAuth from "./components/requireAuth/RequireAuth";
import Home from "./pages/home/Home";
import Gigs from "./pages/gigs/Gigs";
import Gig from "./pages/gig/Gig";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Add from "./pages/add/Add";
import UpdateGig from "./pages/updateGig/UpdateGig";
import MyGigs from "./pages/myGigs/MyGigs";
import Dashboard from "./pages/dashboard/Dashboard";
import Orders from "./pages/orders/Orders";
import Messages from "./pages/messages/Messages";
import Message from "./pages/message/Message";
import Pay from "./pages/pay/Pay";
import Success from "./pages/success/Success";
import NotFound from "./pages/notFound/NotFound";

// Created once, outside the component, so the cache survives re-renders.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      // Retry network and server errors, but not 4xx answers like 404.
      retry: (failureCount, error) =>
        (!error?.response || error.response.status >= 500) && failureCount < 2,
    },
  },
});

function Layout() {
  return (
    <div className="app">
      <ScrollToTop />
      <Navbar />
      <main className="main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const auth = (element) => <RequireAuth>{element}</RequireAuth>;
const sellerOnly = (element) => <RequireAuth seller>{element}</RequireAuth>;

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      { path: "gigs", element: <Gigs /> },
      { path: "gig/:id", element: <Gig /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "dashboard", element: sellerOnly(<Dashboard />) },
      { path: "mygigs", element: sellerOnly(<MyGigs />) },
      { path: "add", element: sellerOnly(<Add />) },
      { path: "update/:id", element: sellerOnly(<UpdateGig />) },
      { path: "orders", element: auth(<Orders />) },
      { path: "messages", element: auth(<Messages />) },
      { path: "message/:id", element: auth(<Message />) },
      { path: "pay/:id", element: auth(<Pay />) },
      { path: "success", element: auth(<Success />) },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;
