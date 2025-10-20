"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Header from "../landing/header";
import Footer from "@/components/common/Footer";
const PrivacyPolicy = () => {
  return (

    <>
        <Header/>
      <div className="min-h-screen bg-gradient-subtle py-12 px-4 sm:px-6 lg:px-8">
      

      {/* Content Section */}
      <Card className=" mx-auto  bg-white shadow-lg rounded-lg">
        <CardContent className="prose prose-lg max-w-none text-gray-800">
              <p><strong>Privacy Policy – Melody Mocktail (USA)</strong></p>
          <p><strong>Effective Date:</strong> Oct 21 2025</p>
           <p>
Your privacy is important to us. This Privacy Policy outlines how we collect, use, and protect your data in compliance with **U.S. privacy laws** (including CCPA/CPRA for California residents).
          </p>
          <Separator className="my-6" />

          <h3>1. Data We Collect</h3>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Account Data:</strong> Name, email, phone number (if provided)</li>
            <li><strong>Post Data:</strong> Details you submit when creating posts</li>
            <li><strong>Chat Data:</strong> Messages exchanged on the platform (securely stored, limited access)</li>
            <li><strong>Payment Data:</strong> Processed securely via third-party payment providers</li>
            <li><strong>Technical Data:</strong> IP address, browser, device info, cookies for analytics</li>
          </ul>

          <Separator className="my-6" />

          <h3>2. How We Use Your Data</h3>
          <ul className="list-disc list-inside space-y-2">
            <li>Display posts and enable user-to-user communication</li>
            <li>Process payments for posting, boosting, and verification</li>
            <li>Improve platform security and prevent fraud</li>
            <li>Send service updates and platform notifications</li>
          </ul>

          <Separator className="my-6" />

          <h3>3. Data Sharing</h3>
          <p>
            We <strong>do not sell personal data</strong>. We share data only with:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Payment processors and service providers necessary for operations</li>
            <li>Law enforcement when legally required</li>
            <li>Moderation or fraud-prevention partners (if necessary)</li>
          </ul>

          <Separator className="my-6" />

          <h3>4. Your Privacy Rights (Including CCPA/CPRA)</h3>
          <p>
            If you are a California resident, you have the right to:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Request access to your personal information</li>
            <li>Request deletion of your data</li>
            <li>Opt-out of the sale or sharing of personal data (we do not sell)</li>
            <li>Request correction of inaccurate information</li>
          </ul>
          <p>
            To exercise these rights, contact us at 📧 <a href="mailto:support@melodymocktail.com" className="text-blue-600 underline">support@melodymocktail.com</a>.
          </p>

          <Separator className="my-6" />

          <h3>5. Cookies & Tracking</h3>
          <ul className="list-disc list-inside space-y-2">
            <li>Improve user experience</li>
            <li>Measure website traffic</li>
            <li>Support analytics and marketing</li>
          </ul>
          <p>
            You can disable cookies through your browser settings, though some features may not work properly.
          </p>

          <Separator className="my-6" />

          <h3>6. Data Security</h3>
          <p>
            We use industry-standard encryption and security measures. However, no system is completely secure — you share information at your own risk.
          </p>

          <Separator className="my-6" />

          <h3>7. Children’s Privacy</h3>
          <p>
            Our platform is not directed to children under 13, and we do not knowingly collect their data.
          </p>

          <Separator className="my-6" />

          <h3>8. Changes to Policy</h3>
          <p>
            We may update this Privacy Policy periodically and will post the new version on this page.
          </p>

          <Separator className="my-6" />

          <h3>9. Contact</h3>
          <p>
            For privacy concerns or data requests: <br />
            📧 <a href="mailto:support@melodymocktail.com" className="text-blue-600 underline">support@melodymocktail.com</a>
          </p>

          <div className="mt-10 text-center">
            <Button
              variant="primary"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="cursor-pointer"
            >
              Back to Top
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
        <Footer/>
    </>
  
  );
};

export default PrivacyPolicy;
