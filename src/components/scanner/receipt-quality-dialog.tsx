import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

interface ReceiptQualityDialogProps {
    isOpen: boolean;
    onClose: () => void;
    errorMessage: string;
}

export function ReceiptQualityDialog({
    isOpen,
    onClose,
    errorMessage,
}: ReceiptQualityDialogProps) {
    // Parse our custom bracket tags from the LLM e.g. [NOT_A_RECEIPT] or [BLURRY]
    const tagMatch = errorMessage.match(/^\[(.*?)\]\s*(.*)$/);
    const title = tagMatch ? tagMatch[1].replace(/_/g, ' ') : 'Scan Error';
    const cleanMessage = tagMatch ? tagMatch[2] : errorMessage;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader className="flex flex-col items-center text-center sm:text-center mt-4">
                    <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4 text-red-600">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <DialogTitle className="text-xl capitalize">{title.toLowerCase()}</DialogTitle>
                    <DialogDescription className="text-base mt-2">
                        {cleanMessage}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6 sm:justify-center">
                    <Button onClick={onClose} className="w-full sm:w-auto">
                        Try Again
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
