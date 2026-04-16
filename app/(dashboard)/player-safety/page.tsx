import { PageHeaderSimple } from "@/app/(shared)/components/PageHeaderSimple"
import Link from "next/link"
import { getPlatformName } from "@/lib/platform-config"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, Clock, DollarSign, Users, AlertTriangle, Mail, ExternalLink } from "lucide-react"

export default function PlayerSafetyPage() {
  const platformName = getPlatformName()
  
  return (
    <div className=" bg-gray-200/60 dark:bg-background -mx-6 px-6">
      {/* Page Header with Navigation */}
      <div className="pt-0">
        <PageHeaderSimple 
          title="" 
          breadcrumbs={[{ label: "Player Safety" }]}
        />
      </div>

      {/* Main Content */}
      <div className="py-16 pt-10">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <header className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary font-display to-pink-700 bg-clip-text text-transparent">
              Player Safety Policy
            </h1>
            <p className="text-xl text-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Version 2.1 • Last updated 23 June 2025
            </p>
          </header>

          {/* Main Content Sections */}
          <section className="space-y-16">
            {/* Introduction */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h4 className="text-xl font-semibold mb-4">If you wish to self-exclude your User Account, please find full details below.</h4>
                
                <p className="text-lg leading-relaxed mb-6">
                  <strong>We encourage you to always enjoy computer games in a safe manner. We have numerous measures as described further below to allow you to engage in our games in a fun and responsible manner.</strong>
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  <strong>Services shall have the same meaning as defined in the Terms of Use of the website</strong>
                </p>

                <h4 className="text-xl font-semibold mb-4"><u>Safe gameplay is when all players:</u></h4>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Have a fun, exciting, and entertaining experience;</li>
                  <li>Exercise control over their playtime and control over any in-game Gold Coin purchases;</li>
                  <li>Play in moderation and not to escape reality;</li>
                  <li>Balance playtime fairly with other real-life activities;</li>
                  <li>Do not avoid work, family, or other commitments to play games;</li>
                  <li>Avoid playing if under the effect of alcohol or any illicit substances; and</li>
                  <li>Avoid playing if they don't feel comfortable or in control of your activities.</li>
                </ul>
              </div>
            </div>

            {/* Spending Limits */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h3 className="text-2xl font-semibold mb-6">Spending Limits</h3>
                <p className="text-lg leading-relaxed mb-4">
                  To avoid spending too much time on computer gaming you can
                </p>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li><strong>limit how much you can spend on Gold Coin Package(s) per day.</strong></li>
                </ul>
                
                <p className="text-lg leading-relaxed mb-4">
                  To set a limit please email{" "}
                  <a href="mailto:support@cool-casino.com" className="text-primary hover:text-primary/80">
                    support@cool-casino.com
                  </a>{" "}
                  or fill in our{" "}
                  <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    Contact Form
                  </a>.
                </p>

                <p className="text-lg leading-relaxed mb-4">
                  We will always try to apply any requested limits as soon as possible, however, the limit may take a reasonable time period to be applied. If at any point you discover the limit has not been successfully applied, you must immediately inform us to{" "}
                  <a href="mailto:support@cool-casino.com" className="text-primary hover:text-primary/80">
                    support@cool-casino.com
                  </a>.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  You can change or revoke the applied limit by emailing{" "}
                  <a href="mailto:support@cool-casino.com" className="text-primary hover:text-primary/80">
                    support@cool-casino.com
                  </a>{" "}
                  or by filling in our{" "}
                  <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    Contact Form
                  </a>. However, the requested limit will be applied for a minimum of twenty-four hours and no changes will be made until at least twenty-four hours after the initial request. Again, we will always try to make any changes as soon as possible, however, the change may take a reasonable period to be applied.
                </p>
              </div>
            </div>

            {/* Gaming Disorder Information */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h3 className="text-2xl font-semibold mb-6">How can you spot an Online Game Behavior Disorder?</h3>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Take notice of behavioral patterns that are characterized by the following:</li>
                  <li>An impaired control over playtime;</li>
                  <li>The need to prioritize gaming over other activities;</li>
                  <li>An elevated interest in games that surpasses that of other interests or daily responsibilities; or</li>
                  <li>A consistent escalation of playtime hours despite the occurrence of negative consequences surrounding the player.</li>
                  <li>It's important to note that for a computer game disorder to be diagnosed, the behavior pattern must be of sufficient severity while resulting in significant impairment of personal, family, social, educational, occupational, or other important areas of functioning, and should normally have been evident for at least 12 months.</li>
                </ul>

                <h3 className="text-2xl font-semibold mb-6">What should you do if you or someone you know may have a Computer Game Behavior Disorder?</h3>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Seek help from a qualified medical professional</li>
                  <li>Take some time to research it. Learn more about the disorder by reading up on the following materials we've compiled here:</li>
                  <li style={{textIndent: '1em'}}>
                    <a href="https://www.smartmobilegamers.org/resources/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                      https://www.smartmobilegamers.org/resources/
                    </a>
                  </li>
                  <li style={{textIndent: '1em'}}>
                    <a href="https://www.npr.org/2019/05/28/727585904/is-gaming-disorder-an-illness-the-who-says-yes-adding-it-to-its-list-of-diseases" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                      https://www.npr.org/2019/05/28/727585904/is-gaming-disorder-an-illness-the-who-says-yes-adding-it-to-its-list-of-diseases
                    </a>
                  </li>
                  <li style={{textIndent: '1em'}}>
                    <a href="https://www.cybersmile.org/help-center/gaming/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                      https://www.cybersmile.org/help-center/gaming/
                    </a>
                  </li>
                  <li>
                    You can also get access additional advice on Gaming Addicts Anonymous{" "}
                    <a href="https://www.gamingaddictsanonymous.org/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                      https://www.gamingaddictsanonymous.org/
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Self-Exclusion Terms */}
            <div className="bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <h3 className="text-2xl font-semibold mb-6">Self-exclusion terms</h3>
                
                <h4 className="text-xl font-semibold mb-4">What is Self-Exclusion?</h4>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Self-Exclusion means a request initiated by you to limit access to our Services. We will make all reasonable efforts to limit your access to all brands offered by Inimitable Solutions Limited and our Group.</li>
                  <li>Self-Exclusion will result in restriction of access to your User Account and a block placed on your User Account so that, as far as we can prevent it, access to your User Account will be denied.</li>
                  <li>Self-Exclusion is not fail-safe and we cannot guarantee that it is. However, we will take reasonable steps to ensure a Self-Exclusion request is implemented correctly.</li>
                  <li>Self-Exclusion also requires commitment to the Self-Exclusion by the Player. Players who request a Self-Exclusion must not try to circumvent the Self-Exclusion by registering a new User Account, setting up new emails to register an account or in any way disguising their identify to register a new account. If you do try to circumvent these player safety tools it may lead to a permanent ban from our Services.</li>
                  <li>We would suggest any Player who requests Self-Exclusion also cease to follow Cool Casino on all social media channels.</li>
                  <li>During a Self-Exclusion a Player should not enter any promotions relating to Cool Casino and will not be permitted to win any competition prizes.</li>
                  <li>During a Self-Exclusion, no daily login will be allowed and no daily login rewards (or any such similar rewards) will be processed.</li>
                </ul>

                <h4 className="text-xl font-semibold mb-4">How do I start the Self-Exclusion process?</h4>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>You can email{" "}
                    <a href="mailto:support@cool-casino.com" className="text-primary hover:text-primary/80">
                      support@cool-casino.com
                    </a>{" "}
                    with the subject line Self Exclusion ("Self Exclusion Request"), or initiate a support chat with us, or select Self Exclusion on our{" "}
                    <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                      Contact Form
                    </a>.
                  </li>
                  <li>The Self Exclusion request must include your full name, address and email address to ensure we can locate your User Account to implement the self-exclusion request.</li>
                  <li>If we cannot locate your User Account using this information, we may request additional information to verify your account.</li>
                  <li>There are two types of self-exclusion that you may request.</li>
                  <li><strong>"Take a Break"</strong> this is where you would like to take a break from our Services but do not wish to permanently close your User Account. Your User Account will be closed for a set period of time. We currently offer:</li>
                  <li style={{textIndent: '1em'}}><strong>"Take a Break"</strong> for a period of seven (7), fourteen (14) or thirty (30) days. During this time access to your User Account will be limited for the period of time requested. Once you select a take a break period your User Account will remain closed for that period of time. It will not be possible to re-open your User Account during this time. Once the Take a Break period has expired access to your User Account will automatically resume unless you email and notify us you do not wish to re-open your User Account.</li>
                  <li><strong>"Self-Exclusion"</strong> this is where you would like to more extensively limit the use of our Services. Self-Exclusion will be for a minimum of six (6) months, however, can extend to as long as you require.</li>
                  <li style={{textIndent: '1em'}}>During this time you will not be able to access the Services. After the initial period for Self Exclusion you can request access to your User Account again by emailing{" "}
                    <a href="mailto:support@cool-casino.com" className="text-primary hover:text-primary/80">
                      support@cool-casino.com
                    </a>{" "}
                    and requesting access to your User-Account.</li>
                  <li style={{textIndent: '1em'}}>Your request will be logged but access to your User Account will be subject to a further seven (7) day waiting period for the re-open request. Once this period has expired you will receive an email asking if you would still like to re-activate your User Account.</li>
                  <li>We may ask you some questions to ensure that you wish to open your User Account and that it is the right option for you.</li>
                  <li>At this point your User Account may be re-opened if you still wish to do so and we are satisfied that it should be re-opened. Re-opening of an account will be at our sole discretion.</li>
                  <li>If you just wish to close your User Account but not permanently prevent access to the Services you can email{" "}
                    <a href="mailto:support@cool-casino.com" className="text-primary hover:text-primary/80">
                      support@cool-casino.com
                    </a>{" "}
                    for account closure.</li>
                  <li>After your Self Exclusion Request has been processed you will receive a confirmation email to the email address that we determine is valid for your User Account.</li>
                  <li>By submitting a request for Self Exclusion, you confirm that you understand the implications and agree not to access our Services during the exclusion period.</li>
                </ul>

                <h4 className="text-xl font-semibold mb-4">How long will it take to complete the Self-Exclusion process?</h4>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>We will process the Self-Exclusion or Take a Break request for an account once received. You will receive a confirmation email once your request is successfully processed. In the event that you choose to continue using your User Account during the Self-Exclusion or Take a Break request period, you are fully responsible for any activity on your User Account.</li>
                  <li>We would recommend that you logout of your User Account and cease your access to our social media as soon as you make your request.</li>
                </ul>

                <h4 className="text-xl font-semibold mb-4">Can you change your mind or reverse a Self-Excluded account?</h4>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Take a Break cannot be modified during the Take a Break period requested. Thereafter your User Account will be re-activated.</li>
                  <li>Self-Exclusion status cannot be modified or reversed in any manner for a period of six (6) months. Thereafter you can request reactivation of your User Account subject to a seven (7) day waiting period.</li>
                  <li>We will not email you to re-activate your User Account during Self-Exclusion period, so it will continue indefinitely until we hear from you.</li>
                  <li>Notwithstanding the above, we may exclude you from our Services for a definite or indefinite period in our sole discretion if we believe that there are reasons to indicate that it is not in your best interests to have access to our Services or that you have a computer games problem.</li>
                </ul>

                <h4 className="text-xl font-semibold mb-4">What happens to my Virtual Coins during the Self-Exclusion Period?</h4>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Your User Account will remain inactive during the Self-Exclusion or Take a Break Period. If a User Account is reactivated, certain Virtual Coins may be reinstated to the User Account to the previous amount immediately preceding the time of Self-Exclusion.</li>
                  <li>No refunds or transfer of Virtual Coins or any other prize redemptions are permitted during the Self-Exclusion Period.</li>
                </ul>

                <h4 className="text-xl font-semibold mb-4">Will Cool Casino still have my account information during the Self-Exclusion Period?</h4>
                <ul className="text-lg leading-relaxed mb-6 space-y-2">
                  <li>Cool Casino will retain certain data during the Self-Exclusion Period in accordance with our{" "}
                    <Link href="/privacy" className="text-primary hover:text-primary/80">
                      Privacy Policy
                    </Link>.
                  </li>
                  <li>Cool Casino will use reasonable efforts not to send any marketing material via email during the Self Exclusion. However, we cannot guarantee that you will not receive such material in error. In such event, please notify Cool Casino Customer Support{" "}
                    <a href="mailto:support@cool-casino.com" className="text-primary hover:text-primary/80">
                      support@cool-casino.com
                    </a>{" "}
                    so we can rectify this.</li>
                  <li>If you require access to your User Account history during this time you will need to contact{" "}
                    <a href="mailto:support@cool-casino.com" className="text-primary hover:text-primary/80">
                      support@cool-casino.com
                    </a>{" "}
                    as you will not have access to your User Account.</li>
                </ul>
              </div>
            </div>

            {/* Contact Support */}
            <div className="bg-primary/10 rounded-3xl p-12 border border-primary/20">
              <div className="text-center">
                <h3 className="text-2xl font-semibold mb-4">Need Help?</h3>
                <p className="text-lg leading-relaxed mb-6">
                  <strong>If you have any questions, or need a break from playing any of our games, please contact{" "}
                  <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    Customer Support
                  </a>.</strong>
                </p>
                <div className="flex gap-4 justify-center">
                  <Button asChild variant="outline">
                    <a href="mailto:support@cool-casino.com">
                      <Mail className="h-4 w-4 mr-2" />
                      Email Support
                    </a>
                  </Button>
                  <Button asChild>
                    <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Contact Form
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

    </div>
  )
}
