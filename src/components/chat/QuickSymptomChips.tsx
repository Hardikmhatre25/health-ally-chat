import { Button } from "@/components/ui/button";
import { 
  Thermometer, 
  Brain, 
  Heart, 
  Stethoscope,
  Smile,
  HelpCircle
} from "lucide-react";

interface QuickSymptomChipsProps {
  onSelect: (symptom: string) => void;
  disabled?: boolean;
}

const quickOptions = [
  { icon: Thermometer, label: "Fever", query: "I have a fever and want to know what might be causing it" },
  { icon: Brain, label: "Headache", query: "I've been experiencing headaches and would like some advice" },
  { icon: Heart, label: "Chest Pain", query: "I'm having some chest discomfort and want to understand if it's serious" },
  { icon: Stethoscope, label: "Cold/Flu", query: "I think I have cold or flu symptoms" },
  { icon: Smile, label: "Mental Health", query: "I've been feeling stressed and anxious lately" },
  { icon: HelpCircle, label: "General Health", query: "I have a general health question" },
];

export const QuickSymptomChips = ({ onSelect, disabled }: QuickSymptomChipsProps) => {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {quickOptions.map((option) => (
        <Button
          key={option.label}
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => onSelect(option.query)}
          className="rounded-full border-2 hover:bg-secondary hover:border-primary/30 transition-all gap-2"
        >
          <option.icon className="w-4 h-4 text-primary" />
          {option.label}
        </Button>
      ))}
    </div>
  );
};
