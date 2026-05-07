import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation } from "@tanstack/react-query";
import { Upload, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { predict } from "@/services/api";
import { PredictionResult } from "@/types/api";
import { PredictionCard } from "@/components/PredictionCard";

export function HomePage() {
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);

  // ✅ ADDED (image preview state)
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: predict,
    onSuccess: (data) => {
      setPrediction(data);
    },
    onError: (error) => {
      console.error("Prediction error:", error);
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setPrediction(null);

      // ✅ ADDED (preview image)
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);

      mutation.mutate(file);
    }
  }, [mutation]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
    multiple: false,
    maxSize: 10 * 1024 * 1024,
  });

  return (
    <div className="container py-8">
      <div className="max-w-4xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Plant Disease Detection
          </h1>
          <p className="text-lg text-gray-600">
            Upload a leaf image to detect disease using AI
          </p>
        </div>

        {/* UPLOAD AREA */}
        <div className="mb-8">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer ${
              isDragActive
                ? "border-green-500 bg-green-50"
                : "border-gray-300 hover:border-green-400"
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2">
              {isDragActive
                ? "Drop image here..."
                : "Drag & drop image or click"}
            </p>
          </div>
        </div>

        {/* ✅ IMAGE PREVIEW (ONLY ADDITION) */}
        {imagePreview && (
          <div className="mb-6 flex justify-center">
            <img
              src={imagePreview}
              alt="Uploaded"
              className="max-w-xs rounded-lg shadow-lg border"
            />
          </div>
        )}

        {/* LOADING */}
        {mutation.isPending && (
          <div className="text-center">
            <Loader2 className="animate-spin mx-auto h-8 w-8 text-green-600" />
            <p>Analyzing image...</p>
          </div>
        )}

        {/* ERROR */}
        {mutation.isError && (
          <div className="text-red-500 text-center">
            <AlertCircle className="mx-auto" />
            <p>Error detecting disease</p>
          </div>
        )}

        {/* SUCCESS */}
        {prediction && !mutation.isPending && (
          <div className="mt-6">
            <div className="bg-green-50 p-4 rounded-lg text-center mb-4">
              <CheckCircle className="mx-auto text-green-600" />
              <p className="font-bold">Analysis Complete</p>
            </div>

            <PredictionCard prediction={prediction} />

            <div className="text-center mt-4 text-lg font-semibold">
              Disease: {prediction.label}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}