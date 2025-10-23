import CorrelationForm from "./correlation-form";

export default function CorrelationPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">AI-Powered Correlation Tool</h1>
        <p className="text-lg text-muted-foreground">
          Leverage AI to uncover hidden relationships between diverse marine datasets.
        </p>
      </div>
      <CorrelationForm />
    </div>
  );
}
