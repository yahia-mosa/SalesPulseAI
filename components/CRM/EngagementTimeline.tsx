import React from 'react';
import { Phone, Mail, Users, FileText, Clock } from 'lucide-react';
import { Interaction } from '../../types';

interface EngagementTimelineProps {
  interactions: Interaction[];
  limit?: number;
}

export const EngagementTimeline: React.FC<EngagementTimelineProps> = ({ interactions, limit }) => {
  const displayInteractions = limit ? interactions.slice(0, limit) : interactions;

  const getIcon = (type: Interaction['type']) => {
    switch (type) {
      case 'Call': return <Phone size={14} className="text-blue-600" />;
      case 'Email': return <Mail size={14} className="text-purple-600" />;
      case 'Meeting': return <Users size={14} className="text-orange-600" />;
      case 'Note': return <FileText size={14} className="text-gray-600" />;
      default: return <Clock size={14} className="text-gray-400" />;
    }
  };

  const getBgColor = (type: Interaction['type']) => {
    switch (type) {
        case 'Call': return 'bg-blue-100';
        case 'Email': return 'bg-purple-100';
        case 'Meeting': return 'bg-orange-100';
        case 'Note': return 'bg-gray-100';
        default: return 'bg-gray-100';
    }
  };

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {displayInteractions.map((interaction, idx) => (
          <li key={interaction.id}>
            <div className="relative pb-8">
              {idx !== displayInteractions.length - 1 ? (
                <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full ${getBgColor(interaction.type)} ring-8 ring-white`}>
                  {getIcon(interaction.type)}
                </div>
                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                  <div>
                    <p className="text-sm text-gray-900">
                      <span className="font-medium text-gray-900">{interaction.type}</span> with{' '}
                      <span className="font-medium text-indigo-600">{interaction.customerName}</span>
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">{interaction.notes}</p>
                  </div>
                  <div className="whitespace-nowrap text-right text-xs text-gray-400">
                    {interaction.date}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
        {displayInteractions.length === 0 && (
            <div className="text-center py-6 text-gray-400 text-sm">No recent activity found.</div>
        )}
      </ul>
    </div>
  );
};