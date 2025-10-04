import Navbar from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="section-container py-12">
        <div className="max-w-4xl mx-auto animate-fade-in">
          <h1 className="text-4xl font-bold text-center mb-8">About Us</h1>

          <Card className="shadow-medium">
            <CardContent className="p-8 space-y-6">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Smart Campus AI Assistant is an AI-powered platform designed to
                streamline campus operations and improve student and faculty
                experiences. It integrates workflow automation, AI-driven career
                guidance, smart leave management, and intelligent communication
                tools into a single ecosystem.
              </p>

              <div>
                <h2 className="text-2xl font-semibold mb-3">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed">
                  To empower students and faculty by simplifying campus workflows,
                  providing personalized career guidance, and enhancing
                  communication using AI technology.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-3">Our Vision</h2>
                <p className="text-muted-foreground leading-relaxed">
                  To create a seamless and intelligent campus ecosystem where
                  students focus on learning and faculty focus on teaching, while AI
                  handles administrative tasks efficiently.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-4">Core Modules</h2>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-primary rounded-full mt-2 mr-3"></span>
                    <span className="text-muted-foreground">Career Guidance AI Assistant</span>
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-primary rounded-full mt-2 mr-3"></span>
                    <span className="text-muted-foreground">Smart Leave & Permission Manager</span>
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-2 h-2 bg-primary rounded-full mt-2 mr-3"></span>
                    <span className="text-muted-foreground">AI Office Admin Assistant (Campus Communication Automation)</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
