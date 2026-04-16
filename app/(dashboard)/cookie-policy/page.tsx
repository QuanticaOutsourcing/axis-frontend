import { PageHeaderSimple } from "@/app/(shared)/components/PageHeaderSimple"
import Link from "next/link"
import { getPlatformName } from "@/lib/platform-config"

export default function CookiePolicyPage() {
  const platformName = getPlatformName()
  
  return (
    <div className="bg-gray-100 dark:bg-background -mx-6 px-6 -mb-26">
      {/* Page Header with Navigation */}
      <div className="pt-0">
        <PageHeaderSimple 
          title=""
          breadcrumbs={[{ label: "Cookie Policy" }]}
        />
      </div>

      {/* Main Content */}
      <div className="py-16 pt-10">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <header className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary font-display to-pink-700 bg-clip-text text-transparent">
              {platformName} Cookie Policy
            </h1>
            <p className="text-xl text-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Transparent information about how we collect and use your data through cookies
            </p>
          </header>

          {/* Main Content Sections */}
          <section className="space-y-16">
            {/* Introduction */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6">
                  At Inimitable Solutions Limited ("IMT", "Cool Casino", "We", "Us", "Our"), we endeavour to be transparent about how we collect and use your data.
                  With this policy, we aim to provide you with enough information to allow you to make an informed decision on the data that you share with us through cookies,
                  when using our Website ("Cookie Policy").
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  IMT use cookies and other similar technologies, as described in this Cookie Policy, when you visit{" "}
                  <a href="https://www.cool-casino.com" className="text-primary hover:text-primary/80">https://www.cool-casino.com</a>{" "}
                  ("Website") or access the services provided on our Website. These technologies allow our Website to work, help us analyse and improve our Website,
                  personalise your experience on our Website and show you relevant advertising. Please read this Cookie Policy together with our{" "}
                  <Link href="/privacy" className="text-primary hover:text-primary/80">Privacy Policy</Link>{" "}
                  for details of what that means for you.
                </p>
              </div>
            </div>

            {/* Table of Contents */}
            <div className="bg-card dark:bg-card/30 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <h2 className="text-3xl font-semibold mb-8 text-center">Table of Contents</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ul className="space-y-2 text-lg">
                  <li><a href="#what-are-cookies" className="text-primary hover:text-primary/80">1. What Are Cookies?</a></li>
                  <li><a href="#how-long-cookies" className="text-primary hover:text-primary/80">2. How Long Do Cookies Last?</a></li>
                  <li><a href="#what-cookies-use" className="text-primary hover:text-primary/80">3. What Cookies Do We Use?</a></li>
                  <li><a href="#email-interactions" className="text-primary hover:text-primary/80">4. How We Measure Email Interactions</a></li>
                </ul>
                <ul className="space-y-2 text-lg">
                  <li><a href="#google-analytics" className="text-primary hover:text-primary/80">5. Google Analytics Advertising Features</a></li>
                  <li><a href="#manage-cookies" className="text-primary hover:text-primary/80">6. How to Manage Your Cookies?</a></li>
                  <li><a href="#changes-policy" className="text-primary hover:text-primary/80">7. Changes to This Cookie Policy</a></li>
                  <li><a href="#contact-us" className="text-primary hover:text-primary/80">8. Contact Us</a></li>
                </ul>
              </div>
            </div>

            {/* What Are Cookies */}
            <div id="what-are-cookies" className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h2 className="text-3xl font-semibold mb-6">1. What Are Cookies?</h2>
                <p className="text-lg leading-relaxed mb-6">
                  Cookies are small data files that are stored on your device, typically containing a unique identifier. They are created when you visit a website and hold a small amount of data.
                  In addition to cookies, we use similar technologies, such as 'pixel tags', on our Website and in our emails. Pixel tags are tiny graphic elements with unique identifiers that generally work alongside cookies, registering when a device accesses a particular page or content.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Cookies have a number of functions ranging from those which are essential for the running of the Website to those which analyse your usage to enable us to tailor content to your preferences.
                  In simple terms, cookies collect, record and share information about you and/or your device when you view or use a website. This information can include your language preference or login information,
                  the device and/or browser you are using, the date and time of visits, and how you are using a website.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  We use ‘first-party cookies’ and ‘third-party cookies’. First party cookies are placed by us to collect information about your interaction with our Sites. Third party cookies, on the other hand, are cookies that we allow to be placed by third parties (e.g. external service providers, advertising and marketing providers etc.) and may be used by those relevant third parties for their own purposes. These cookies are normally used to enable us to embed media and services from external providers, such as signing up and logging in via Google or Facebook. You can disable non-strictly necessary first party and third party cookies at any time. However, please note that certain third-party cookies are sometimes beyond our control, meaning we cannot always manage or restrict them directly. If you use third-party services (e.g., signing up or logging in via Google or Facebook) or frequently visit their websites and then return to our Sites, we strongly recommend reviewing their privacy and cookie policies to understand how they collect and use your information.
                </p>
                <div className="bg-primary/10 mb-6 rounded-2xl p-6 border border-primary/20">
                  <p className="text-lg leading-relaxed mb-0">
                    <strong>We do not sell information collected through cookies under any circumstances.</strong>
                  </p>
                </div>
                <p className="text-lg leading-relaxed mb-6">
                  More information about cookies can be found at - <a href="https://www.allaboutcookies.org/" className="text-primary hover:text-primary/80">All About Cookies</a>
                </p>
              </div>
            </div>

            {/* How Long Do Cookies Last */}
            <div id="how-long-cookies" className="bg-card dark:bg-card/30 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h2 className="text-3xl font-semibold mb-6">2. How Long Do Cookies Last?</h2>
                <p className="text-lg leading-relaxed mb-6">
                  Cookies usually have expiry dates that determine how long they stay in your browser or on your device.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                    <h3 className="text-lg font-semibold mb-3 text-primary">Session Cookies</h3>
                    <p className="text-muted-foreground mb-3">
                      Session cookies are temporary cookies that expire automatically whenever you close your browser. These are generally used to record your input (e.g. to remember your inputs or progress in games) or to provide security (e.g. to protect transactions when making payments).
                    </p>
                  </div>
                  <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                    <h3 className="text-lg font-semibold mb-3 text-primary">Persistent Cookies</h3>
                    <p className="text-muted-foreground mb-3">
                      Persistent cookies usually stay in your browser for a set period, or until you manually delete them. These types of cookies allow us to "remember" who you are and to show you relevant content.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Cookie Types */}
            <div id="what-cookies-use" className="bg-card dark:bg-card/30 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <h2 className="text-3xl font-semibold mb-8 text-center">3. What Cookies Do We Use?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                  <h3 className="text-lg font-semibold mb-3 text-primary">Strictly Necessary Cookies</h3>
                  <p className="text-muted-foreground mb-3">
                    These cookies are necessary for our Website to function and cannot be switched off in our systems. They enable core Website functionalities (e.g. page navigation), identify you once you login, provide security (e.g. when carrying out transactions) and ensure that pages load quickly (e.g. load-balancing cookies). Our Website cannot function properly without these cookies.
                  </p>
                  <p className="text-muted-foreground mb-3">
                    No permission is required for the use of strictly necessary cookies because they are necessary for the Website's operation. You can set your browser to block or alert you about these cookies, but some parts of our Website will not then work. These cookies typically store information in a session and are deleted once the session ends or when you close your browser.
                  </p>
                </div>
                <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                  <h3 className="text-lg font-semibold mb-3 text-primary">Functionality Cookies</h3>
                  <p className="text-muted-foreground mb-3">
                    These cookies enhance the functionality and usability of our Website by providing additional features that improve your experience. For example, these cookies may remember choices you make on our Website (e.g. language preferences) to personalise your browsing experience. You can disable functionality cookies, but doing so may result in certain features or customization options being unavailable.
                  </p>
                </div>
                <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                  <h3 className="text-lg font-semibold mb-3 text-primary">Performance Cookies</h3>
                  <p className="text-muted-foreground mb-3">
                    These cookies are used to help us understand how you interact with our Website. For example, such cookies allow us to count the number of visits to our Website, which pages are visited most frequently, how you navigate the Website, and if you encounter any error messages. The primary purpose of these cookies is to analyse and improve the performance of our Website by providing insights into user behaviour and indicating areas of our Website which need improvement. Performance cookies are considered non-essential for the basic functioning of the Website and you have the option to disable them. If you do so, we will not be able to efficiently monitor and improve the performance of our Website.
                  </p>
                </div>
                <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                  <h3 className="text-lg font-semibold mb-3 text-primary">Targeting Cookies</h3>
                  <p className="text-muted-foreground mb-3">
                    These cookies may be set through our Website by us or our third party partners. They may be used by us and those third parties to gather information about your browsing habits and interests. They do this by uniquely identifying your browser and internet device. These cookies may collect data such as pages viewed, links clicked, and interactions with ads and are intended to understand what kind of content you are interested in so that we can show you relevant adverts that will interest you. These cookies may also measure the effectiveness of advertising. You may choose to disable these cookies but you will experience less targeted advertising which may not be of your interest.
                  </p>
                  <p className="text-muted-foreground mb-3">
                    Information about some of our third party partners and how they collect and use your information through their cookies, and how to further control your ad preferences (where offered by the third party), is available in the links below:
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <a href="https://policies.google.com/technologies/ads?hl=en-GB" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 text-center p-2 bg-background/30 rounded-lg text-sm">
                      Google
                    </a>
                    <a href="https://www.facebook.com/privacy/explanation" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 text-center p-2 bg-background/30 rounded-lg text-sm">
                      Facebook
                    </a>
                    <a href="https://help.twitter.com/en/rules-and-policies/x-cookies" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 text-center p-2 bg-background/30 rounded-lg text-sm">
                      Twitter
                    </a>
                    <a href="https://ads.tiktok.com/i18n/official/policy/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 text-center p-2 bg-background/30 rounded-lg text-sm">
                      TikTok
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Email Interactions */}
            <div id="email-interactions" className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h2 className="text-3xl font-semibold mb-6">4. How We Measure Email Interactions</h2>
                <p className="text-lg leading-relaxed mb-6">
                  Our emails contain tracking technologies, such as performance cookies and pixel tags (see above for more information about these). These enable us to recognise when our marketing subscribers have opened an email or clicked certain links. This allows us to record each subscriber's email address, IP address, device ID, date, and time associated with each open and click for a campaign.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  We use this data to create reports about how interesting or useful our marketing campaigns were to our users, then we can adjust them to make our campaigns more relevant.
                </p>
              </div>
            </div>

            {/* Google Analytics Advertising Features */}
            <div id="google-analytics" className="bg-card dark:bg-card/30 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h2 className="text-3xl font-semibold mb-6">5. Google Analytics Advertising Features</h2>
                <p className="text-lg leading-relaxed mb-6">
                  Our Website uses Google Analytics Advertising Features such as Google Analytics and Enhanced Conversion services, a service of Google, Inc., 1600 Amphitheatre Parkway, Mountain View, CA 94043 USA ("Google Analytics" or "Google"). Google Analytics uses cookies, identifiers for mobile devices, or similar technology to analyse your use of our Website, such as time, place and frequency of your visits to our Website. Google compiles this data, which we use to offer better user experiences, perform analytics, analyse traffic, personalise content, and offer ads that match your interest. The information generated by these cookies about your use of our Website is transmitted to a Google server in the US and stored there. You can learn more about how Google Analytics collects and uses information from their{" "}
                  <a href="https://www.google.com/policies/privacy/partners/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">Website</a>.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Google{" "}
                  <a href="https://support.google.com/google-ads/answer/9888656" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">enhanced conversion services</a>{" "}
                  allows us to measure the performance of our Google Ads. Google states that this feature is designed to measure the performance of our Google advertising, while still protecting user privacy. This supplements existing conversion cookies by sending hashed conversion data from our Website to Google. Hashing is a one-way encryption method that encrypts data by converting any plain text input values (such as email – johndoe@email.com) into a unique string of characters and numbers, known as a hash value (#Q15BH&A3!01>K8?M%V). The hash value is matched with signed-in Google accounts in order to attribute advertising conversions to ad events, such as clicks and views. You can read more about how Google uses Enhanced Conversion data{" "}
                  <a href="https://support.google.com/adspolicy/answer/9755941" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">here</a>.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  Google may also transfer this information to third parties where required to do so by law or where such third parties process this data on Google's behalf. Google states that it will never associate your IP address with other data held by Google. You can prevent these cookies from being stored by selecting the appropriate settings in your browser. We provide some useful information on how you can manage your cookies in the sections below. You should be aware, however, that by doing so you may not be able to enjoy the full functionality of our Website. To opt out of Google Analytics Advertising Features, please visit{" "}
                  <a href="https://support.google.com/analytics/answer/181881?hl=en" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">Google support page</a>{" "}
                  or, alternatively, you may access the Google Analytics Opt Out Browser Add-on, currently located{" "}
                  <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">here</a>. You can also opt out of advertising cookies using the{" "}
                  <a href="https://adssettings.google.com/anonymous?hl=en" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">Google Ad Settings</a>. By consenting to performance and targeting cookies, you consent to our use of the Google Analytics Advertising Services described above, which may include the association of data across your unauthenticated and authenticated session activities on our Sites.
                </p>
              </div>
            </div>

            {/* Managing Cookies */}
            <div id="manage-cookies" className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h2 className="text-3xl font-semibold mb-6">6. How to Manage Your Cookies?</h2>
                <p className="text-lg leading-relaxed mb-6">
                  You can change your cookie preferences at any time by accessing our Cookie Settings tool, including withdrawing any consent you provided at any time. 
                  You can opt-out of each cookie category except strictly necessary cookies. Please note that if you choose to disable non-strictly necessary cookies, 
                  you will still be able to use our Website though your access to some functionalities and areas of our Website may be restricted or will not function properly.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  You can also manage and delete cookies through most internet browsers by changing your cookie controls on the relevant web browser you are using. 
                  As the means by which you can manage cookies through your web browser controls vary from browser-to-browser, you should visit your web browser's help menu for more information. 
                  Here are the instructions for some of the most popular desktop web browsers:
                </p>
                
                <div className="bg-primary/10 rounded-2xl p-6 border border-primary/20 mb-6">
                  <ul className="space-y-3">
                    <li>
                      <a href="https://support.google.com/chrome/answer/95647?co=GENIE.Platform%3DDesktop" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                        Google Chrome
                      </a>
                    </li>
                    <li>
                      <a href="https://support.mozilla.org/en-US/kb/clear-cookies-and-site-data-firefox" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                        Firefox
                      </a>
                    </li>
                    <li>
                      <a href="https://support.apple.com/en-gb/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                        Safari
                      </a>
                    </li>
                    <li>
                      <a href="https://support.microsoft.com/en-gb/windows/delete-and-manage-cookies-168dab11-0753-043d-7c16-ede5947fc64d" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                        Internet Explorer
                      </a>
                    </li>
                  </ul>
                </div>

                <p className="text-lg leading-relaxed mb-6">
                  You should be aware that most web browsers are set to automatically allow cookies by default. By accessing your browser settings (usually via privacy or security) 
                  you can set your web browser to refuse cookies, or disable and/or delete cookies altogether.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  With regards to pixel tags, please note that you cannot decline or disable them. However, if you turn off or opt out of cookies, the pixel tag will only detect an anonymous visit.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  For more information on cookie management and blocking or deleting cookies for a wide variety of web browsers, you can also visit{" "}
                  <a href="https://allaboutcookies.org/how-to-manage-cookies" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">All About Cookies</a>.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  If you wish to exercise your right to opt out of the sharing of your personal information with third parties for the purpose of targeted advertising, 
                  you can use our Cookie Settings to disable targeting cookies.
                </p>
                <p className="text-lg leading-relaxed mb-6">
                  We would like to clarify that refusing cookies does not mean that you will no longer see advertisements. If you choose to disable cookies, 
                  you will simply be presented with advertisements that are no longer adapted to your interests and may be repeated more often.
                </p>
              </div>
            </div>

            {/* Changes to Cookie Policy */}
            <div id="changes-policy" className="bg-card dark:bg-card/30 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h2 className="text-3xl font-semibold mb-6">7. Changes to This Cookie Policy</h2>
                <p className="text-lg leading-relaxed mb-6">
                  We may update this Cookie Policy from time to time in order to reflect, for example, changes to the cookies we use or for other operational, legal or regulatory reasons. 
                  The most recent version of this Cookie Policy will always be available on our Website. We encourage you to check this Cookie Policy regularly to stay informed about our use of cookies and similar technologies.
                </p>
                <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">Last updated:</strong> 21 July 2025
                  </p>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div id="contact-us" className="bg-card dark:bg-card/30 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h2 className="text-3xl font-semibold mb-6">8. Contact Us</h2>
                <p className="text-lg leading-relaxed mb-6">
                  If you have any questions about the way we use cookies, you can contact our Privacy Team at{" "}
                  <a href="mailto:privacy@cool-casino.com" className="text-primary hover:text-primary/80">privacy@cool-casino.com</a>
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
