"use client"

import { Button } from "../../ui/button";
import { useRef } from "react";
import { DragDropContext, Draggable, Droppable, DropResult } from "@hello-pangea/dnd";
import Image from "next/image";
import { Badge } from "../../ui/badge";
import { MoveIcon, XIcon } from "lucide-react";

export type ImageUpload ={
    id: string;
    url: string;
    file?: File;
};

type Props ={
    images?: ImageUpload[];
    onImagesChange: (images: ImageUpload[]) => void;
    urlFormatter?: (image: ImageUpload) => string;
};

export default function MultiImageUploader({
    images = [],
    onImagesChange,
    urlFormatter
}: Props){
    const uploadInputRef = useRef<HTMLInputElement | null>(null);

    const handleDragEnd = (result : DropResult) =>{
        if(!result.destination){
            return;
        }

        const items = Array.from(images);
        const [reorderedImage] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedImage);
        onImagesChange(items);
    }

    const handleDelete =(id:string) =>{
        const updatedImages = images.filter((image) => image.id !== id);
        onImagesChange(updatedImages);
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) =>{
        const files = Array.from(e.target.files || []);
        const newImages = files.map((file, index) =>{
            return {
                id: `${Date.now()}-${index}-${file.name}`,
                url: URL.createObjectURL(file),
                file,
            }
        });

        onImagesChange([...images, ...newImages]);
        if (e.target) e.target.value = "";
    };

    return(
        <div className="w-full max-w-3xl mx-auto p-4">
            <input 
                className="hidden" 
                ref={uploadInputRef} 
                type="file" 
                multiple 
                accept="image/*"
                onChange={handleInputChange} 
            />
            <Button 
                className="w-full" 
                variant="outline" 
                type="button" 
                onClick={()=> uploadInputRef?.current?.click()}
            >
                Upload Images
            </Button>

            <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="property-images" direction="vertical">
                    {(provided)=> (
                        <div {...provided.droppableProps} ref={provided.innerRef} className="mt-4 space-y-2">
                            {images.map((image, index) => (
                                <Draggable key={image.id} draggableId={image.id} index={index}>
                                    {(provided) => (
                                        <div 
                                            {...provided.draggableProps} 
                                            {...provided.dragHandleProps} 
                                            ref={provided.innerRef}
                                            className="relative p-2"
                                        >
                                            <div className="bg-gray-100 dark:bg-slate-900 rounded-lg flex items-center overflow-hidden gap-2 p-2 border border-slate-200 dark:border-slate-800">
                                                <div className="size-16 relative shrink-0">
                                                    <Image 
                                                        src={urlFormatter ? urlFormatter(image) : image.url} 
                                                        alt="" 
                                                        fill 
                                                        className="object-cover rounded-md"
                                                    />
                                                </div>
                                                <div className="grow">
                                                    <p className="text-sm font-medium">
                                                        Image {index + 1}
                                                    </p>
                                                    {index === 0 && 
                                                        <Badge variant="success">
                                                            Featured Image
                                                        </Badge>
                                                    }
                                                </div>
                                                <div className="flex items-center p-2 gap-2">
                                                    <button type="button" className="text-red-500 p-2 hover:bg-red-50 rounded" onClick={()=> handleDelete(image.id)}>
                                                        <XIcon className="h-4 w-4" />
                                                    </button>
                                                    <div className="text-gray-500 cursor-grab">
                                                        <MoveIcon className="h-4 w-4" />
                                                    </div>
                                                </div>  
                                            </div>
                                        </div>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
        </div>
    )
}