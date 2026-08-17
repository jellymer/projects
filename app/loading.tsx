import LoadingPage from "@/components/custom/loading-page";

export default function RootLoading() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background">
      <LoadingPage />
    </div>
  );
}