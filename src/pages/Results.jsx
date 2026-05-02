import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { analyzeCv } from '../services/cvAnalysisService';
import { findJobs, generateCoverLetter, generateActionPlan } from '../services/geminiService';
import { Briefcase, ArrowLeft, Star, ExternalLink, Activity, AlertTriangle, CheckCircle2, FileText, Copy, X, Check, BookOpen, Lightbulb, Rocket } from 'lucide-react';

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const formData = location.state?.formData;

  const [loadingStep, setLoadingStep] = useState('Initializing...');
  const [analysis, setAnalysis] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [actionPlan, setActionPlan] = useState(null);
  const [error, setError] = useState('');
  const [mergedProfile, setMergedProfile] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [isGeneratingLetter, setIsGeneratingLetter] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!formData) {
      navigate('/');
      return;
    }

    const processProfile = async () => {
      try {
        let currentProfile = { ...formData };
        let cvAnalysisResult = null;

        if (formData.cv) {
          setLoadingStep('Analyzing your CV using Gemini 2.0...');
          
          const base64String = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(formData.cv);
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = (error) => reject(error);
          });

          cvAnalysisResult = await analyzeCv(base64String, formData);
          setAnalysis(cvAnalysisResult);

          const extractedSkills = cvAnalysisResult.extractedSkills || [];
          const combinedSkills = [...new Set([...formData.skills, ...extractedSkills])];
          currentProfile.skills = combinedSkills;
        }

        setMergedProfile(currentProfile);
        setLoadingStep('Scouting opportunities across Nigeria...');
        
        const jobResults = await findJobs(currentProfile);
        setJobs(jobResults);

        if (jobResults.length > 0) {
          setLoadingStep('Crafting your personal action plan...');
          const plan = await generateActionPlan(currentProfile, jobResults);
          setActionPlan(plan);
        }
        
        setLoadingStep(''); 
      } catch (err) {
        console.error("Error processing profile:", err);
        setError('Something went wrong while finding opportunities. Please try again.');
        setLoadingStep('');
      }
    };

    processProfile();
  }, [formData, navigate]);

  const handleGenerateLetter = async (job) => {
    setSelectedJob(job);
    setIsModalOpen(true);
    setCoverLetter('');
    setIsGeneratingLetter(true);
    setIsCopied(false);

    const letter = await generateCoverLetter(mergedProfile, job);
    setCoverLetter(letter);
    setIsGeneratingLetter(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(coverLetter);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "bg-green-100 text-green-800 border-green-200";
    if (score >= 50) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-gray-100 text-gray-800 border-gray-200";
  };

  if (!formData) return null;

  return (
    <div className="min-h-screen bg-[#F8FAF9] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-naija-green transition-colors font-medium"
          >
            <ArrowLeft size={20} /> Back to Home
          </button>
          <div className="text-right">
            <h1 className="text-2xl font-bold text-gray-900">Your Opportunities</h1>
            <p className="text-sm text-gray-500">{formData.fullName} • {formData.department}</p>
          </div>
        </div>

        {/* Loading State */}
        {loadingStep && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-lg border border-gray-100">
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 border-4 border-naija-light rounded-full"></div>
              <div className="absolute inset-0 border-4 border-naija-green rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-naija-green">
                <Activity size={32} className="animate-pulse" />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 animate-pulse">{loadingStep}</h2>
            <p className="text-gray-500 mt-2">Harnessing AI to boost your career...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl flex items-center gap-3">
            <AlertTriangle className="flex-shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Results Area */}
        {!loadingStep && !error && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: CV Analysis */}
              <div className="lg:col-span-1 space-y-6">
                {analysis ? (
                  <div className="bg-white rounded-3xl p-6 shadow-md border border-green-50 h-full">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-lg font-bold text-gray-800">CV Analysis</h2>
                      <div className="bg-naija-green text-white px-3 py-1 rounded-full font-bold text-sm">
                        {analysis.score}/100
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-naija-green" /> Extracted Skills
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {analysis.extractedSkills?.map((skill, idx) => (
                            <span key={idx} className="bg-green-50 text-green-700 px-2 py-1 rounded text-xs font-medium border border-green-100">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <AlertTriangle size={16} className="text-amber-500" /> Key Improvements
                        </h3>
                        <ul className="space-y-2">
                          {analysis.improvements?.map((imp, idx) => (
                            <li key={idx} className="text-sm text-gray-700 bg-amber-50/50 p-3 rounded-xl border border-amber-100/50">
                              {imp}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <Star size={16} className="text-blue-500" /> Skill Gaps to Fill
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {analysis.skillGaps?.map((gap, idx) => (
                            <span key={idx} className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium border border-blue-100">
                              {gap}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-center text-gray-500">
                    <p>No CV was uploaded for analysis.</p>
                  </div>
                )}
              </div>

              {/* Right Column: Job Listings */}
              <div className="lg:col-span-2 space-y-6">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Briefcase className="text-naija-green" /> Recommended Roles
                </h2>
                
                {jobs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {jobs.map((job, idx) => (
                      <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 group flex flex-col h-full">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-bold text-gray-900 group-hover:text-naija-green transition-colors line-clamp-1">{job.title}</h3>
                            <p className="text-sm text-gray-600">{job.company}</p>
                          </div>
                          <div className={`text-xs font-bold px-2 py-1 rounded-lg border shrink-0 ${getScoreColor(job.matchScore)}`}>
                            {job.matchScore}% Match
                          </div>
                        </div>
                        
                        <p className="text-xs text-gray-500 mb-3 font-medium bg-gray-50 inline-block px-2 py-1 rounded">📍 {job.location}</p>
                        
                        <p className="text-sm text-gray-700 mb-6 flex-grow line-clamp-3">
                          {job.description}
                        </p>
                        
                        <div className="pt-4 border-t border-gray-100 mt-auto flex flex-col gap-2">
                          <button 
                            onClick={() => handleGenerateLetter(job)}
                            className="flex items-center justify-center gap-2 w-full py-2.5 bg-naija-green hover:bg-green-700 text-white font-medium rounded-xl transition-colors text-sm shadow-sm shadow-green-200"
                          >
                            <FileText size={16} /> Apply + Generate Cover Letter
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl p-10 text-center shadow-sm border border-gray-100">
                    <p className="text-gray-500">We couldn't find active matches at the moment. Try adjusting your skills!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Plan Section */}
            {actionPlan && (
              <div className="mt-12">
                <div className="bg-gradient-to-br from-[#008751]/10 to-white border border-[#008751]/20 rounded-3xl p-8 shadow-sm">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3 mb-8">
                    <Rocket className="text-naija-green" size={28} /> 
                    Your AI Career Coach Action Plan
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Skills to Learn */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
                      <div className="flex items-center gap-2 mb-4">
                        <BookOpen className="text-blue-500" size={20} />
                        <h3 className="font-bold text-gray-800">Top Skills to Learn</h3>
                      </div>
                      <div className="space-y-4 flex-grow">
                        {actionPlan.skillsToLearn?.map((item, idx) => (
                          <div key={idx} className="border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                            <h4 className="font-semibold text-gray-900 text-sm">{item.skill}</h4>
                            <p className="text-xs text-gray-600 mt-1 mb-2">{item.reason}</p>
                            <a 
                              href={item.resourceUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 px-2 py-1 rounded"
                            >
                              {item.resourceName} <ExternalLink size={10} />
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* LinkedIn Tip */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-blue-600 text-xl font-bold px-1">in</span>
                        <h3 className="font-bold text-gray-800">LinkedIn Optimization</h3>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed flex-grow">
                        {actionPlan.linkedInTip}
                      </p>
                      <div className="mt-4 pt-4 border-t border-gray-50">
                        <p className="text-xs text-gray-500 italic">Tailored for the Nigerian tech ecosystem to catch recruiters' attention.</p>
                      </div>
                    </div>

                    {/* Project Idea */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
                      <div className="flex items-center gap-2 mb-4">
                        <Lightbulb className="text-amber-500" size={20} />
                        <h3 className="font-bold text-gray-800">2-Week Portfolio Project</h3>
                      </div>
                      <h4 className="font-bold text-naija-green text-sm mb-2">{actionPlan.projectIdea?.title}</h4>
                      <p className="text-sm text-gray-700 leading-relaxed flex-grow">
                        {actionPlan.projectIdea?.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Cover Letter Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
              <div>
                <h3 className="text-xl font-bold text-gray-900">AI Cover Letter</h3>
                {selectedJob && (
                  <p className="text-sm text-gray-500">For {selectedJob.title} at {selectedJob.company}</p>
                )}
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-grow bg-white">
              {isGeneratingLetter ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <div className="w-12 h-12 border-4 border-naija-light border-t-naija-green rounded-full animate-spin"></div>
                  <p className="text-gray-600 font-medium">Crafting your professional letter...</p>
                </div>
              ) : (
                <div className="whitespace-pre-wrap text-gray-700 text-sm leading-relaxed font-serif bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  {coverLetter}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <a 
                href={selectedJob?.applicationLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-naija-green font-semibold hover:text-green-800 transition-colors"
              >
                Proceed to Application <ExternalLink size={16} />
              </a>
              
              <button
                onClick={handleCopy}
                disabled={isGeneratingLetter}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
                  isCopied 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 shadow-sm disabled:opacity-50'
                }`}
              >
                {isCopied ? <><Check size={16} /> Copied!</> : <><Copy size={16} /> Copy to Clipboard</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
