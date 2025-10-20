import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import api from "@/lib/axios";
import Cookies from 'js-cookie';

const questions = [
  {
    id: 'income',
    question: 'Do you have a stable monthly income?',
    options: ['Yes', 'No']
  },
  {
    id: 'moveIn',
    question: 'When do you plan to move in?',
    options: ['Immediately', '1-2 months', '3+ months']
  },
  {
    id: 'stayDuration',
    question: 'How long do you intend to stay?',
    options: ['3-6 months', '6-12 months', '1+ year']
  },
  {
    id: 'occupants',
    question: 'How many people will be living in the property?',
    isNumber: true
  },
  {
    id: 'occupation',
    question: 'Are you a student or working professional?',
    options: ['Student', 'Working Professional', 'Other']
  }
];

export default function TenantQuestionsDialog({ open, onOpenChange, propertyId, roomId }) {
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const token = Cookies.get('userToken');
      if (!token) {
        throw new Error('Please login to submit your request');
      }

      const formattedAnswers = Object.entries(answers).map(([question, answer]) => {
        const questionText = questions.find(q => q.id === question)?.question;
        return {
          question: questionText,
          answer: answer.toString()
        };
      });

      const response = await api.post(
        '/api/v1/property/rental-request',
        {
          property_id: propertyId,
          room_id: roomId,
          response: formattedAnswers
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.status === 200 || response.status === 201) {
        onOpenChange(false); // Close dialog on success
      } else {
        throw new Error(response.data?.message || 'Failed to submit request');
      }
    } catch (err) {
      setError(err.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Property Interest Form</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {questions.map((q) => (
            <div key={q.id} className="space-y-2">
              <Label>{q.question}</Label>
              {q.isNumber ? (
                <Input
                  type="number"
                  min="1"
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers(prev => ({
                    ...prev,
                    [q.id]: e.target.value
                  }))}
                  required
                  className={cn(error && !answers[q.id] && "border-red-500")}
                />
              ) : (
                <RadioGroup
                  value={answers[q.id]}
                  onValueChange={(value) => setAnswers(prev => ({
                    ...prev,
                    [q.id]: value
                  }))}
                  required
                >
                  {q.options.map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <RadioGroupItem value={option} id={`${q.id}-${option}`} />
                      <Label htmlFor={`${q.id}-${option}`}>{option}</Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            </div>
          ))}

          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}

          <div className="flex justify-end">
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-[#EE436B] text-white hover:bg-[#d63c61]"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
