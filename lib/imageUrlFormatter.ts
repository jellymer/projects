export default function imageURLFormatter(imagePath: string): string {
    if (!imagePath) return "/placeholder-image.jpg";
    
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
        return imagePath;
    }
    const cleanPath = imagePath.replace(/^gs:\/\/[^/]+\//, "");

    return `https://firebasestorage.googleapis.com/v0/b/fire-homes-course.appspot.com/o/${encodeURIComponent(
        cleanPath
    )}?alt=media`;
}