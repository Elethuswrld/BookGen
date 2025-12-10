'use client';
import { AppHeader } from "@/app/components/app-header";
import { UploadForm } from "@/app/components/upload-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UploadPage() {
    return (
        <div className="flex flex-col min-h-screen">
            <AppHeader />
            <main className="flex-1 container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto">
                    <div className="mb-8">
                        <Link href="/">
                            <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Back to Library</Button>
                        </Link>
                    </div>
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold font-headline">Upload a New Book</h1>
                        <p className="text-muted-foreground">Add a book from your collection to start learning.</p>
                    </div>
                    <UploadForm />
                </div>
            </main>
        </div>
    )
}
