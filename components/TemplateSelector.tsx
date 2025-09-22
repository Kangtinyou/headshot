
import React, { FC } from 'react';
import type { Template } from '../types';
import { TEMPLATES } from '../constants';
import { CheckCircleIcon } from './Icon';

interface TemplateSelectorProps {
  onTemplateSelect: (template: Template) => void;
  selectedTemplateId?: string;
}

export const TemplateSelector: FC<TemplateSelectorProps> = ({ onTemplateSelect, selectedTemplateId }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {TEMPLATES.map((template) => {
            const isSelected = template.id === selectedTemplateId;
            return (
                <div
                    key={template.id}
                    className={`cursor-pointer group relative overflow-hidden rounded-lg transition-all duration-300 ${isSelected ? 'ring-4 ring-brand-primary' : 'ring-2 ring-transparent hover:ring-brand-primary/50'}`}
                    onClick={() => onTemplateSelect(template)}
                    role="button"
                    aria-pressed={isSelected}
                    aria-label={`Select ${template.name} template`}
                >
                    <img src={template.previewUrl} alt={template.name} className="w-full h-full object-cover aspect-[3/4] transition-transform duration-300 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3">
                        <h4 className="text-white text-sm font-semibold truncate">{template.name}</h4>
                    </div>
                     {isSelected ? (
                        <div className="absolute inset-0 bg-brand-primary/70 flex items-center justify-center transition-opacity duration-300">
                           <CheckCircleIcon className="w-10 h-10 text-white" />
                        </div>
                     ) : (
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <span className="text-white font-bold">Choose</span>
                        </div>
                     )}
                </div>
            );
        })}
    </div>
  );
};
