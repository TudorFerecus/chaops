import React, { useState } from 'react';
import { apiClient } from '../../api/axios';
import { toast } from 'react-hot-toast';
import './MockPage.css';
import { Tab, Ep } from './types';
import { getGroups } from './constants';

import { HeaderSection } from './components/HeaderSection';
import { TabNavigation } from './components/TabNavigation';
import { EndpointList } from './components/EndpointList';
import { RequestBodyEditor } from './components/RequestBodyEditor';
import { ResponseTerminal } from './components/ResponseTerminal';

const MockPage: React.FC = () => {
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [targetId, setTargetId] = useState('123');
  const [activeTab, setActiveTab] = useState<Tab>('agents');

  const [selectedEp, setSelectedEp] = useState<Ep | null>(null);
  const [requestBody, setRequestBody] = useState<string>('');

  const groups = getGroups();

  const exec = async (ep: Ep, customBody?: string) => {
    const url = ep.path(targetId);
    setLoading(true);
    setResponse(null);
    let parsedData = undefined;

    if (ep.requiresBody && customBody) {
      try {
        parsedData = JSON.parse(customBody);
      } catch {
        toast.error('Valid JSON required for request body!');
        setLoading(false);
        return;
      }
    }

    try {
      const res = await apiClient({
        method: ep.method.toLowerCase(),
        url,
        data: parsedData,
      });
      setResponse(JSON.stringify(res.data, null, 2).replace(/\\n/g, '\n'));
      toast.success(`${ep.method} ${url}`);
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const error = err as any;
      setResponse(
        error.response
          ? JSON.stringify(error.response.data, null, 2).replace(/\\n/g, '\n')
          : error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEndpoint = (ep: Ep) => {
    setSelectedEp(ep);
    setResponse(null);
    if (ep.requiresBody) {
      setRequestBody(JSON.stringify(ep.defaultBody || {}, null, 2));
    } else {
      exec(ep);
    }
  };

  return (
    <div className="min-h-screen w-full bg-navy-950 text-white font-sans overflow-x-hidden relative">
      <div className="fixed -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[140px] pointer-events-none" />
      <div className="fixed -bottom-40 -right-40 w-[700px] h-[700px] rounded-full bg-purple-700/10 blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 py-12 space-y-8">
        <HeaderSection targetId={targetId} setTargetId={setTargetId} />

        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
          <div className="flex flex-col gap-6">
            <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

            <EndpointList
              activeTab={activeTab}
              groups={groups}
              selectedEp={selectedEp}
              onSelectEndpoint={handleSelectEndpoint}
            />
          </div>

          <div className="flex flex-col gap-6">
            {selectedEp?.requiresBody && (
              <RequestBodyEditor
                requestBody={requestBody}
                setRequestBody={setRequestBody}
                onSend={() => exec(selectedEp, requestBody)}
              />
            )}

            <ResponseTerminal loading={loading} response={response} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockPage;
