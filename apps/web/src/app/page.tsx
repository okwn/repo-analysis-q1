import {
  Hero,
  FeatureGrid,
  AudienceSection,
  WorkflowSection,
  ReportExamples,
  BenefitsSection,
  CTASection,
  Section,
} from "@/components/marketing";

export default function Home() {
  return (
    <>
      <Hero />
      <Section alt>
        <FeatureGrid />
      </Section>
      <Section>
        <AudienceSection />
      </Section>
      <Section alt>
        <WorkflowSection />
      </Section>
      <Section>
        <BenefitsSection />
      </Section>
      <Section alt>
        <ReportExamples />
      </Section>
      <CTASection />
    </>
  );
}
