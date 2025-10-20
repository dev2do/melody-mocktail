"use client"
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Header from "../landing/header";
import Footer from "@/components/common/Footer";

const Terms = () => {
  return (
    <>

    <Header/>
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      

      {/* Content Section */}
      <Card className=" mx-auto   rounded-lg">
        <CardContent className="prose prose-lg max-w-none text-gray-800">
          <p><strong>Terms & Conditions – Melody Mocktail (USA)</strong></p>
          <p><strong>Effective Date:</strong> Oct 21 2025</p>

          <p>
            Welcome to <strong>Melody Mocktail</strong>, a U.S.-based online marketplace for connecting users for rental offers, rental requirements, travel companion postings, legal help, and events. By using our website or mobile app (“Services”), you agree to these Terms & Conditions (“Terms”). Please read carefully before using our platform.
          </p>

          <Separator className="my-6" />

          <h3>1. Platform Role</h3>
          <p>
            Melody Mocktail is a <strong>neutral platform and intermediary</strong>. We <strong>do not own, operate, or guarantee</strong> any rental property, travel arrangement, legal service, or event listed on the platform. We do not participate in or control any agreement, transaction, or meeting between users. All interactions are <strong>user-to-user at your own risk</strong>.
          </p>

          <Separator className="my-6" />

          <h3>2. Eligibility</h3>
          <p>
            You must be <strong>18 years or older</strong> (or the age of majority in your state) to use our Services. By signing up, you confirm that the information you provide is <strong>true and accurate</strong>.
          </p>

          <Separator className="my-6" />

          <h3>3. User Accounts</h3>
          <ul className="list-disc list-inside space-y-2">
            <li>You are responsible for safeguarding your login credentials.</li>
            <li>You are responsible for all activity under your account.</li>
            <li>You agree to keep your profile information current and truthful.</li>
          </ul>

          <Separator className="my-6" />

          <h3>4. User-Generated Content</h3>
          <p>You may post:</p>
          <ul className="list-disc list-inside space-y-2">
            <li>Rental properties or requirements</li>
            <li>Travel companion requests</li>
            <li>Legal requirement postings</li>
            <li>Events</li>
          </ul>
          <p>You agree that:</p>
          <ul className="list-disc list-inside space-y-2">
            <li>You are solely responsible for your content.</li>
            <li>You will not post false, misleading, fraudulent, harmful, or illegal information.</li>
            <li>You grant Melody Mocktail a <strong>non-exclusive, royalty-free license</strong> to display and distribute your posts on the platform.</li>
          </ul>
          <p>We reserve the right to remove posts that violate these Terms or U.S. law.</p>

          <Separator className="my-6" />

          <h3>5. Payments</h3>
          <p>We charge <strong>only</strong> for:</p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Posting fees</strong> (beyond any free quota)</li>
            <li><strong>Post boosting</strong> (highlighting your post for increased visibility)</li>
            <li><strong>Identity verification fees</strong> (optional, to earn a “Verified” badge)</li>
          </ul>
          <p>All fees are displayed before payment. <strong>Payments are final and non-refundable</strong> unless required by law.</p>

          <Separator className="my-6" />

          <h3>6. Identity Verification</h3>
          <p>
            Users who choose to undergo ID verification consent to provide government-issued identification (e.g., driver’s license, passport) for the purpose of confirming identity.
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Verification data is securely processed and stored only as long as needed to complete verification or as required by law.</li>
            <li>Verified status does <strong>not guarantee safety, reliability, or trustworthiness</strong> of a user — it only confirms that their identity has been validated.</li>
          </ul>

          <Separator className="my-6" />

          <h3>7. Chat & Communications</h3>
          <p>We provide an <strong>in-platform chat</strong> feature for communication between users.</p>
          <ul className="list-disc list-inside space-y-2">
            <li>Chats are private and not shared with third parties, except:</li>
            <ul className="list-disc list-inside ml-6 space-y-1">
              <li>When required by law, subpoena, or legal request</li>
              <li>When necessary for moderation, fraud prevention, or safety investigations</li>
            </ul>
          </ul>
          <p>We encourage users to be cautious about sharing sensitive personal or financial details.</p>

          <Separator className="my-6" />

          <h3>8. User Responsibility & Safety</h3>
          <ul className="list-disc list-inside space-y-2">
            <li>Verifying the identity and credibility of other users before meeting, renting, or transacting</li>
            <li>Using safe practices (e.g., meeting in public places)</li>
            <li>Reporting fraudulent or suspicious activity</li>
          </ul>
          <p>Melody Mocktail does <strong>not guarantee</strong> the accuracy of posts or the outcome of any interaction between users.</p>

          <Separator className="my-6" />

          <h3>9. FTC Disclosure</h3>
          <p>
            Posts may contain affiliate links or sponsored content. We may earn a commission when you engage with certain links — in compliance with the <strong>FTC Endorsement Guidelines</strong>.
          </p>

          <Separator className="my-6" />

          <h3>10. Limitation of Liability</h3>
          <p>
            TO THE MAXIMUM EXTENT PERMITTED BY U.S. LAW, MELODY MOCKTAIL AND ITS AFFILIATES ARE NOT LIABLE FOR:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES</li>
            <li>LOSS OF PROFITS OR DATA</li>
            <li>HARM ARISING FROM USER INTERACTIONS, FRAUD, OR MEETUPS</li>
          </ul>
          <p>YOUR USE OF THE PLATFORM IS AT YOUR OWN RISK.</p>

          <Separator className="my-6" />

          <h3>11. Indemnification</h3>
          <p>
            You agree to indemnify and hold Melody Mocktail harmless from any claims, damages, or expenses arising from:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Your use of the platform</li>
            <li>Your violation of these Terms</li>
            <li>Your interaction with other users</li>
          </ul>

          <Separator className="my-6" />

          <h3>12. Termination</h3>
          <p>
            We may suspend or terminate accounts that violate these Terms, engage in fraud, or harm the community.
          </p>

          <Separator className="my-6" />

          <h3>13. Governing Law & Jurisdiction</h3>
          <p>
            These Terms are governed by the <strong>laws of the State of [Insert State, e.g., Delaware or California]</strong>, without regard to conflict-of-law rules. All disputes must be resolved in state or federal courts located in [Insert State/County].
          </p>

          <Separator className="my-6" />

          <h3>14. Changes to Terms</h3>
          <p>
            We may update these Terms periodically. Updated Terms will be posted on this page, and continued use constitutes acceptance.
          </p>

          <Separator className="my-6" />

          <h3>15. Contact</h3>
          <p>
            For questions, contact us: <br />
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

export default Terms;
