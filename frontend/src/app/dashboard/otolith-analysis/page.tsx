import OtolithForm from "./otolith-form";

export default function OtolithAnalysisPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Otolith Morphometrics AI</h1>
        <p className="text-lg text-muted-foreground">
          Upload otolith images for automated morphometric analysis and species identification.
        </p>
      </div>
      <OtolithForm />
    </div>
  );
}
