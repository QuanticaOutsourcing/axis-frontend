import { PageHeader } from "@/app/(shared)/components/PageHeader"
import Link from "next/link"
import { getPlatformName } from "@/lib/platform-config"

export default function PrivacyPage() {
  const platformName = getPlatformName()
  
  return (
    <div className="bg-gray-200/80 -mx-6 px-6 dark:bg-background">
      {/* Page Header with Navigation */}
      <div className="pt-0">
        <PageHeader 
          title="" 
          description=""
          breadcrumbs={[{ label: "Privacy Policy" }]}
        />
      </div>

      {/* Main Content */}
      <div className="py-16 pt-10">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <header className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary font-display to-pink-700 bg-clip-text text-transparent">
              Privacy Policy
            </h1>
            <p className="text-xl text-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Version 2.2 • Last modified 23 June 2025
            </p>
          </header>

          {/* Main Content Sections */}
          <section className="space-y-16">
            {/* Introduction */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6">
                  <strong>AS STATED IN THE COOL CASINO TERMS OF USE, ALL OF YOUR ACTIVITY THROUGH THIS SITE INCLUDING THIS PRIVACY POLICY IS SUBJECT TO THE TERMS OF USE - INCLUDING MANDATORY ARBITRATION PROVISIONS IN THE TERMS OF USE WHICH REQUIRE YOU TO ARBITRATE ANY CLAIMS AGAINST AS AN INDIVIDUAL AND NOT AS PART OF A CLASS ACTION. YOU MAY ACCESS THE TERMS OF USE{" "}
                  <Link href="/terms-of-use" className="text-primary hover:text-primary/80">
                    HERE
                  </Link>
                  </strong>
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  This website is owned and operated by Inimitable Solutions Limited. We respect your privacy and understand that you have a right to know why we collect your personal information and what we do with it. This Privacy Policy applies to information we collect through our Sites (as defined below) as well as information we may collect offline.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  This policy describes the type of information we collect from you and/or that you may provide us when you visit and/or use this website and/or any of our mobile applications (individually or collectively, "Sites"). "You/your/user(s)" means you as a user of our Sites.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  By accessing the Sites, you acknowledge this Privacy Policy and agree to be bound by this Privacy Policy. If there is anything you do not understand, please email any inquiry to <strong>privacy@cool-casino.com</strong>. If at any time you do not agree to this Privacy Policy, please do not use the Sites or provide us with any personal information.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  We reserve the right to change or update this Privacy Policy by posting such changes or updates to the Sites or emailing you notice of the changes. Amendments to this Privacy Policy will be posted at this URL and will be effective when posted. You can tell if this Privacy Policy has changed by checking the last modified date that appears at the top of this Privacy Policy. Your continued use of the Sites following the posting of any amendment, modification or change shall constitute your acceptance thereof.
                </p>
              </div>
            </div>

            {/* Your Security */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>YOUR SECURITY</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  We strive to keep your Personal Information private and safe. We take commercially reasonable physical, electronic and administrative steps to maintain the security of Personal Information collected, including limiting the number of people who have physical access to database servers, as well as employing electronic security systems and password protections that guard against unauthorized access. All payment transactions will be handled through our third-party payment processor, and we will not have access to your credit card number or other such financial data.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Unfortunately, despite our best efforts, the transmission of data over the Internet cannot be guaranteed to be 100% secure. While we will use reasonable means to ensure the security of information you transmit through the Sites, any transmission of Personal Information is at your own risk. We cannot guarantee that such information will not be intercepted by third parties, and we will not be liable for any breach of the security of your Personal Information resulting from causes or events that are beyond our control, including, without limitation, your own act or omission, corruption of storage media, defects in third-party data security products or services, power failures, natural phenomena, riots, acts of vandalism, hacking, sabotage, or terrorism, and we are not responsible for unauthorized circumvention of any privacy settings or security measures contained on the Sites.
                </p>
              </div>
            </div>

            {/* Information We Collect */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>INFORMATION WE COLLECT</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  We collect various information that identifies you as a person ("Personal Information") in two ways. First, we collect Personal Information that you provide to us. Second, we collect certain Automated Information that may contain Personal Information when you use our Sites.
                </p>

                <h4 className="text-xl font-semibold mb-4"><strong>Personal Information You Provide to Us</strong></h4>
                <p className="text-lg leading-relaxed mb-4">The Personal Information you provide to us is generally:</p>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>contact details including name, email, telephone number, and address;</li>
                  <li>login and account information, including unique user ID and password;</li>
                  <li>personal details including date of birth and purchase history; and</li>
                  <li>personal preferences including your wish list as well as marketing preferences.</li>
                </ul>

                <p className="text-lg leading-relaxed mb-4">We collect Personal Information directly from you when you provide it to us. This typically occurs when you:</p>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Make a purchase with us online;</li>
                  <li>Send us an email or other communication;</li>
                  <li>Join any of our social networking sites;</li>
                  <li>Register for an account with us;</li>
                  <li>Participate in our promotions, surveys, and/or contests;</li>
                  <li>Play our social games;</li>
                </ul>

                <h4 className="text-xl font-semibold mb-4"><strong>Automated Information</strong></h4>
                <p className="text-lg leading-relaxed mb-4">
                  We also collect information, some of which may be Personal Information, through automated means when you visit our Sites ("Automated Information") such as:
                </p>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>the IP address of the device you use to connect to the internet (which may include information about your geographic location);</li>
                  <li>the unique identifiers of your device;</li>
                  <li>your browser characteristics;</li>
                  <li>your device characteristics;</li>
                  <li>your operating system;</li>
                  <li>your language preferences;</li>
                  <li>the URLs through which you were referred to our Site;</li>
                  <li>information on actions taken by you on our Site;</li>
                  <li>dates and times of your visits to our Site; or</li>
                  <li>the pages you accessed on our Site.</li>
                </ul>

                <p className="text-lg leading-relaxed mb-6">
                  We collect Automated Information automatically as you navigate through our Site as explained further below.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  We may collect information, which may include certain Personal Information data such as your IP address, from your browser when you use our Sites. We use a variety of methods, such as cookies and pixel tags to collect this information, which may include your (a) IP address; (b) unique cookie identifier, cookie information and information on whether your device has software to access certain features; (c) unique device identifier and device type; (d) domain, browser type and language; (e) operating system and system settings; (f) country and time zone; (g) previously visited websites; (h) information about your interaction with our Sites such as click behavior, purchases and indicated preferences; and (i) access times and referring URLs.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  Most web browsers automatically accept cookies. If you do not wish to have cookies on your system, you can set your browser to refuse them. Please review the specific instructions from your browser in order to do this. However, please note that not accepting cookies may make certain features of our Sites unavailable or difficult to view or use.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  In some of our email messages we may use a "click-through URL" linked to content on our Sites. When you click one of these URLs, you will pass through our web server before arriving at the destination web page. We track this click-through data to help us determine interest in particular topics and measure the effectiveness of our Sites. If you prefer not to be tracked through our emails, simply avoid clicking text or graphic links in the email.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  Third parties may also collect information via our Sites through cookies, third party plug-ins and widgets in order to deliver our targeted advertisements to you across the Internet.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  Our web server may collect clickstream information such as the address (or URL) of the website that you came from before visiting the Sites, which pages you visit on the Sites, which browser you used to view the Sites, and any search terms you may have entered on our site, among other things. The Sites may also use other technologies to track which pages our visitors view.
                </p>
              </div>
            </div>

            {/* How We Use Information */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>HOW WE USE THE INFORMATION WE COLLECT</strong></h4>
                <p className="text-lg leading-relaxed mb-4">Most commonly we will use your Personal Information in the following circumstances:</p>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Where you have asked us to do so, or consented to us doing so;</li>
                  <li>Where we need to do so in order to perform a contract we have entered into with you;</li>
                  <li>Where it is necessary for our legitimate interests (or those of a third party) and your fundamental;</li>
                  <li>rights do not override those interests; and</li>
                  <li>Where we need to comply with a legal or regulatory obligation.</li>
                </ul>
              </div>
            </div>

            {/* Sharing Information */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>SHARING PERSONAL INFORMATION WITH THIRD PARTIES</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  We are committed to maintaining your trust and we want you to understand when and with whom we may share Personal Information and information collected about you. We do not share your Personal Information with any third parties except as set forth herein.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  We may disclose your Personal Information to outside individuals and/or companies that help us bring you the products and services we offer and to create, operate, and maintain our Sites. For example, we may work with third parties to: (a) manage a database of customer information; (b) assist us in distributing e-mails; (c) assist us with direct marketing and data collection; (d) provide data storage and analysis; (e) provide fraud prevention; (f) provide customer service; (g) provide order fulfillment and/or delivery services; and (h) provide other services designed to assist us in developing and running our Sites and maximizing our business potential. We require that these outside companies agree to keep all information shared with them confidential and to use the information only to perform their obligations to us.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  If we seek investors or go through a business transition, including but not limited to, a merger, acquisition by another company, or a sale of all or a portion of our assets, your Personal Information may be shared as part of the negotiation of the transaction and will likely be among the assets transferred in the event of a sale or partial sale of our assets.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  We may disclose your Personal Information when legally required to do so, to cooperate with law enforcement investigations or other legal proceedings, to protect against misuse or unauthorized use of the Website, to limit our legal liability and protect our rights or to protect the rights, property or safety of Users of the Sites or the public.
                </p>
              </div>
            </div>

            {/* Targeted Advertising */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>TARGETED ADVERTISING AND REMARKETING</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  You may see advertisements for our products/services on other websites and mobile applications because we work with third party advertisers to engage in remarketing and retargeting activities. Through our relationships with these advertisers, we can target messaging to our users by interest-based, demographic, contextual, and other means. These third-party advertisers track your online activities over time and across websites and mobile applications by collecting information through automated means, including through the use of third-party cookies, web server logs, and web beacons. They use this information to show you advertisements that may be tailored to your individual interests. The information our advertising partners may collect includes data about your visits to websites and mobile applications that participate in the relevant advertising networks, such as the pages or advertisements you view and the actions you take on the websites or apps. This data collection takes place both on our Sites and on third-party websites and mobile applications that participate in the advertising networks. This process also helps us track the effectiveness of our marketing efforts. Some third-party advertising companies may be advertising networks that are members of the Network Advertising Initiative, which offer a single location to opt out of ad targeting from member companies (<a href="https://www.networkadvertising.org" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">www.networkadvertising.org</a>).
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  See the "Privacy Notice for California Residents"{" "}
                  <Link href="/privacy/california" className="text-primary hover:text-primary/80">
                    here
                  </Link>.
                </p>
              </div>
            </div>

            {/* Other Websites */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>OTHER WEBSITES</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  Our Sites may contain links or references to websites operated by third parties, or you may have come to our Sites using a link found in another website. This does not mean that we endorse these websites or the goods or services they provide. We do not make any representations or warranties about any website that may be linked to the Site. Such other websites are independent from us, and we have no control over, or responsibility for, their information, products or activities. Our privacy practices may differ from those of these other websites. If you provide Personal Information at one of these third-party websites, you are subject to the privacy policy of the operator of that website, not our Privacy Policy. Please make sure you understand the other website's privacy policy before providing such website with any Personal Information.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  If you use a third-party website or application (e.g. Facebook, Google +, Twitter) to access our Sites or your account on our Sites, your activities on such third-party sites or apps are governed by the privacy practices of those sites or apps. The privacy policies of other sites and apps may differ significantly from ours, and we have no control over the operation of those sites or apps or the manner in which the collect, store, or process data.
                </p>
              </div>
            </div>

            {/* Your Choices */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>YOUR CHOICES ABOUT HOW WE USE YOUR INFORMATION AND OPTING OUT</strong></h4>
                <p className="text-lg leading-relaxed mb-6">There are ways by which you can control how your Personal Information is used.</p>

                <h4 className="text-xl font-semibold mb-4"><strong>Tracking</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  You can set your browser to refuse some or all cookies or to alert you when cookies are being sent. Please visit your specific browser's instructions for doing this. The "Help" function on most browsers contains information on how you can set your browser to notify you before accepting cookies, or you can disable them entirely. If you opt out of cookies, you will not be able to take advantage of various features of the Sites that are available to other users. For example, we may use cookies to recognize you by name when you return to this site so you don't have to login again and provide your password each time. If you use more than one browser, you will need to change each browser's settings in order to refuse cookies.
                </p>

                <h4 className="text-xl font-semibold mb-4"><strong>Promotional Offers</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  If you do not wish to receive our email promotional offers by emailing{" "}
                  <a href="mailto:privacy@cool-casino.com" className="text-primary hover:text-primary/80">
                    privacy@cool-casino.com
                  </a>
                  , or clicking on the "unsubscribe" link found in emails we send to you. Please allow up to ten (10) business days for changes to your email preferences to take effect. During that time, you may continue to receive email communications from us that were already in process. Opting out of receiving our communications will not affect your receipt of service-related communications, such as payment confirmations and delivery status updates, if we have a data breach, or other such communications for which we have a legal obligation to inform you and/or to prevent fraud or harm to our Sites, our business, and/or third parties.
                </p>

                <h4 className="text-xl font-semibold mb-4"><strong>Advertising</strong></h4>
                <p className="text-lg leading-relaxed mb-4">
                  If you do not want us to use information that we collect for us to deliver advertisements to you, you can opt-out of receiving such advertising.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  You may opt out of Internet-based and mobile advertising on your mobile device by visiting TRUSTe's Ad Preference Manager, currently available at{" "}
                  <a href="https://preferences-mgr.truste.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    https://preferences-mgr.truste.com/
                  </a>
                  , the Digital Advertising Alliance's consumer choice page, currently available at{" "}
                  <a href="http://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    http://www.aboutads.info/choices/
                  </a>
                  , or the Network Advertising Initiative (NAI) opt out tool currently available at{" "}
                  <a href="http://www.networkadvertising.org/choices/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    http://www.networkadvertising.org/choices/
                  </a>.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  When using the ad industry opt out tools described above, note that: (a) if you opt-out we may still collect some data about your online activity for operational purposes (such as fraud prevention), but it will not be used by us for the purpose of targeting ads to you; (b) if you use multiple browsers or devices you may need to execute this opt out on each browser or device; and (c) other ad companies' opt-outs may function differently than our opt-out, and we have no control over the practices of any third-parties. We do not make any representations or warranties about such opt-out services. Such services are independent from us, and we have no control over, or responsibility for their performance.
                </p>

                <h4 className="text-xl font-semibold mb-4"><strong>Analytics</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  Our Sites use Google Analytics, a web analysis service of Google, Inc., 1600 Amphitheatre Parkway, Mountain View, CA 94043 USA,{" "}
                  <a href="https://www.google.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    www.google.com
                  </a>{" "}
                  ("Google Analytics" or "Google"). Google Analytics employs cookies that are stored to your computer in order to facilitate an analysis of your use of the site. The information generated by these cookies, such as time, place and frequency of your visits to our site, including your IP address, is transmitted to Google's location in the US and stored there.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Google may also transfer this information to third parties where required to do so by law or where such third parties process this data on Google's behalf. Google states that it will in never associate your IP address with other data held by Google. You can prevent cookies from being installed by adjusting the settings on your browser software accordingly as noted elsewhere in this Privacy Policy. You should be aware, however, that by doing so you may not be able to make full use of all the functions of our Sites.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Google Analytics also offers a deactivation add-on for most current browsers that provides you with more control over what data Google can collect on websites you access. The add-on tells the JavaScript (ga.js) used by Google Analytics not to transmit any information about website visits to Google Analytics. However, the browser deactivation add-on offered by Google Analytics does not prevent information from being transmitted to us or to other web analysis services we may engage.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Google Analytics also uses electronic images known as web beacons (sometimes called single pixel gifs) and are used along with cookies to compile aggregated statistics to analyze how our Sites are used.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  You can find additional information on how to install the browser add-on referenced above at the following link:{" "}
                  <a href="https://tools.google.com/dlpage/gaoptout?hl=en" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    https://tools.google.com/dlpage/gaoptout?hl=en
                  </a>.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Our products and services use Google Analytics and its associated tracking technologies to help display our ads you see on other sites, and to help us manage and optimize our online advertising efforts. To opt out of Google Analytics Advertising Features, visit{" "}
                  <a href="https://support.google.com/analytics/answer/181881?hl=en" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    https://support.google.com/analytics/answer/181881?hl=en
                  </a>{" "}
                  or you may access the Google Analytics Opt Out Browser Add-on, currently located at{" "}
                  <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    https://tools.google.com/dlpage/gaoptout
                  </a>.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  In addition, we use Clarity (<a href="http://clarity.microsoft.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">clarity.microsoft.com</a>), HotJar (<a href="https://www.hotjar.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">www.hotjar.com</a>), AppsFlyer (<a href="https://www.appsflyer.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">https://www.appsflyer.com</a>), Bloomreach (<a href="https://www.bloomreach.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">www.bloomreach.com</a>), Seon (<a href="https://www.seon.io" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">www.seon.io</a>) and Opti-X (<a href="https://opti-x.optimove.net" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">opti-x.optimove.net</a>) for analytics.
                </p>
              </div>
            </div>

            {/* Legal Disclosure */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>DISCLOSURE FOR LEGAL PURPOSES</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  You hereby authorize us to disclose any of your Personal Information pursuant to judicial and administrative proceedings and to law enforcement or government agencies if we are legally required to do so. You also authorize us to disclose Personal Information if we believe the disclosure is necessary or appropriate in the event of an investigation of improper or illegal conduct in connection with the Sites, such as fraud, misrepresentation, intellectual property infringement, or other activity that may put us at risk for liability.
                </p>
              </div>
            </div>

            {/* Right of Erasure */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>RIGHT OF ERASURE</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  You can request us to erase your personal data where there is no compelling reason to continue processing. This right only applies in certain circumstances, it is not a guaranteed or absolute right. Please email{" "}
                  <a href="mailto:privacy@cool-casino.com" className="text-primary hover:text-primary/80">
                    privacy@cool-casino.com
                  </a>{" "}
                  if you wish to request erasure of your personal data.
                </p>
              </div>
            </div>

            {/* Disputes */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>DISPUTES</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  This Privacy Policy will be interpreted in accordance with the laws of the State of Delaware and the United States of America, without regard to its conflict-of-law provisions. By visiting the Sites, you agree that, except as otherwise specified herein, the laws of the State of Delaware without regard to principles of conflict of laws, will govern any dispute of any sort that might arise between us or any of our affiliates regarding your visit and use of the Sites.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  We and you agree that in the event of any dispute, the party wishing to address the dispute must contact the other party in writing, including by e-mail, and advise the other party of the dispute in reasonable detail as well as informing the other party of the remedy being sought. We may send you notices via the email address you provide to us, and all notices to us shall be sent to the following email address:{" "}
                  <a href="mailto:privacy@cool-casino.com" className="text-primary hover:text-primary/80">
                    privacy@cool-casino.com
                  </a>{" "}
                  and include the words "DISPUTE NOTICE" in the subject. The parties shall then make a good faith effort to resolve the dispute before resorting to more formal means of resolution. In the event that the dispute is not resolved through this procedure, the party raising the dispute may proceed to mandatory arbitration as set forth in the{" "}
                  <Link href="/terms-of-use" className="text-primary hover:text-primary/80">
                    Terms of Use
                  </Link>.
                </p>
              </div>
            </div>

            {/* Children */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-6"><strong>CHILDREN</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  Effective 23 June 2025, the minimum age to use the Sites has been increased from 18 to 21. Our services are only intended for individuals aged 21 and above. We do not knowingly collect or solicit Personal Information from anyone under the age of 21. If we become aware that we have collected Personal Information from an individual under the age of 21, we will take reasonable steps to delete such information promptly. In certain circumstances, we may be legally required to retain specific information—for example, to comply with regulatory obligations, legal proceedings, or to enforce our terms of service. In such cases, we will retain only the minimum necessary information and ensure it is handled securely and in accordance with applicable laws.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Personal Information collected in accordance with prior policies remains subject to our Privacy Policy and applicable legal requirements.
                </p>

                <h4 className="text-xl font-semibold mb-4"><strong>CONFIDENTIAL INFORMATION</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  We do not want you to send to us any confidential or proprietary information through email or otherwise. Any information, materials, suggestions, ideas or comments sent to us will be considered non-confidential, and by submitting the same to us, you are giving us the absolute right to use, modify, reproduce, transmit, display and distribute the information for any purpose whatsoever, with no payment or other compensation to you. However, we will not use your name unless we are required by law to identify the source of the materials, information, suggestions, ideas or comments, or unless we first obtain your permission.
                </p>

                <h4 className="text-xl font-semibold mb-4"><strong>ASSIGNMENT</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  We may freely assign this Privacy Policy or any of our rights and/or obligations hereunder to any successor.
                </p>

                <h4 className="text-xl font-semibold mb-4"><strong>CONTACT</strong></h4>
                <p className="text-lg leading-relaxed mb-6">
                  If you have any questions about your privacy or security at the Sites, or wish to update your Personal Information, please send an email to{" "}
                  <a href="mailto:privacy@cool-casino.com" className="text-primary hover:text-primary/80">
                    privacy@cool-casino.com
                  </a>.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

    </div>
  )
}
