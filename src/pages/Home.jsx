import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, X, Briefcase, GraduationCap, Code, CheckCircle2, Zap } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    university: '',
    department: '',
    yearOfStudy: '',
    skills: [],
    jobType: '',
    cv: null
  });
  
  const [skillInput, setSkillInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newSkill = skillInput.trim();
      if (newSkill && formData.skills.length < 3 && !formData.skills.includes(newSkill)) {
        setFormData(prev => ({ ...prev, skills: [...prev.skills, newSkill] }));
        setSkillInput('');
      }
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const handleJobTypeSelect = (type) => {
    setFormData(prev => ({ ...prev, jobType: type }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, cv: e.target.files[0] }));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        setFormData(prev => ({ ...prev, cv: file }));
      } else {
        alert("Please upload a PDF file.");
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/results', { state: { formData } });
  };

  const fillDemoData = () => {
    setFormData({
      fullName: 'Chidera Okafor',
      university: 'University of Lagos',
      department: 'Computer Science',
      yearOfStudy: '300L',
      skills: ['Python', 'HTML/CSS', 'Excel'],
      jobType: 'Internship',
      cv: null
    });
  };

  const jobTypes = ['Internship', 'Full-time', 'Both'];
  const years = ['100L', '200L', '300L', '400L', '500L', '600L', 'Masters', 'PhD'];

  return (
    <div className="flex-grow bg-gradient-to-br from-white via-naija-light to-[#c8e6d8] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-3xl w-full bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/40">
        
        {/* Header Section */}
        <div className="bg-naija-green px-8 py-10 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent mix-blend-overlay"></div>
          
          <button 
            onClick={fillDemoData}
            type="button"
            className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-bold py-1.5 px-3 rounded-full backdrop-blur-md transition-colors"
          >
            <Zap size={14} className="text-yellow-300" />
            Demo Mode
          </button>

          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2 relative z-10 flex items-center justify-center gap-3">
            <GraduationCap size={40} className="text-white" />
            NaijaCareers <span className="text-green-200">AI</span>
          </h1>
          <p className="text-naija-light text-lg max-w-xl mx-auto relative z-10">
            Empowering Nigerian students to land their dream internships and early-career roles using AI.
          </p>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="px-8 py-10 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="space-y-2">
              <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/50 focus:ring-2 focus:ring-naija-green focus:border-naija-green transition-all outline-none"
                placeholder="e.g. Chukwuemeka Adebayo"
              />
            </div>

            {/* University */}
            <div className="space-y-2">
              <label htmlFor="university" className="block text-sm font-semibold text-gray-700">University</label>
              <input
                type="text"
                id="university"
                name="university"
                required
                value={formData.university}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/50 focus:ring-2 focus:ring-naija-green focus:border-naija-green transition-all outline-none"
                placeholder="e.g. University of Lagos"
              />
            </div>

            {/* Department */}
            <div className="space-y-2">
              <label htmlFor="department" className="block text-sm font-semibold text-gray-700">Department / Course</label>
              <input
                type="text"
                id="department"
                name="department"
                required
                value={formData.department}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/50 focus:ring-2 focus:ring-naija-green focus:border-naija-green transition-all outline-none"
                placeholder="e.g. Computer Science"
              />
            </div>

            {/* Year of Study */}
            <div className="space-y-2">
              <label htmlFor="yearOfStudy" className="block text-sm font-semibold text-gray-700">Year of Study</label>
              <select
                id="yearOfStudy"
                name="yearOfStudy"
                required
                value={formData.yearOfStudy}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/50 focus:ring-2 focus:ring-naija-green focus:border-naija-green transition-all outline-none appearance-none"
              >
                <option value="" disabled>Select your level</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 flex justify-between">
              <span>Top Skills (Max 3)</span>
              <span className="text-gray-400 text-xs font-normal">{formData.skills.length}/3 added</span>
            </label>
            <div className="p-2 border border-gray-200 rounded-xl bg-white/50 focus-within:ring-2 focus-within:ring-naija-green focus-within:border-naija-green transition-all">
              <div className="flex flex-wrap gap-2">
                {formData.skills.map(skill => (
                  <span key={skill} className="inline-flex items-center gap-1 bg-naija-light text-naija-green px-3 py-1 rounded-lg text-sm font-medium">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="text-naija-green hover:text-green-800 focus:outline-none">
                      <X size={14} />
                    </button>
                  </span>
                ))}
                {formData.skills.length < 3 && (
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleSkillKeyDown}
                    className="flex-1 min-w-[120px] px-2 py-1 bg-transparent border-none outline-none text-sm placeholder-gray-400"
                    placeholder={formData.skills.length === 0 ? "Type a skill and press Enter..." : "Add another skill..."}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Job Type Preference */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">What are you looking for?</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {jobTypes.map(type => (
                <button
                  type="button"
                  key={type}
                  onClick={() => handleJobTypeSelect(type)}
                  className={`py-3 px-4 rounded-xl flex items-center justify-center gap-2 border transition-all ${
                    formData.jobType === type 
                      ? 'bg-naija-green text-white border-naija-green shadow-md shadow-green-200' 
                      : 'bg-white text-gray-600 border-gray-200 hover:border-naija-green hover:bg-naija-light/50'
                  }`}
                >
                  {type === 'Internship' && <GraduationCap size={18} />}
                  {type === 'Full-time' && <Briefcase size={18} />}
                  {type === 'Both' && <Code size={18} />}
                  <span className="font-medium text-sm">{type}</span>
                </button>
              ))}
            </div>
            {/* Hidden input to ensure it's required for native form validation if needed, though we handle submit manually */}
            <input type="hidden" name="jobType" required value={formData.jobType} />
          </div>

          {/* CV Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Upload CV (PDF format, optional)</label>
            <div 
              className={`mt-1 flex justify-center px-6 pt-8 pb-8 border-2 border-dashed rounded-xl transition-all cursor-pointer ${
                isDragging ? 'border-naija-green bg-naija-light scale-[1.01]' : 'border-gray-300 bg-white/50 hover:border-naija-green/60 hover:bg-naija-light/30'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="space-y-3 text-center">
                {formData.cv ? (
                  <div className="flex flex-col items-center text-naija-green">
                    <CheckCircle2 size={40} className="mb-2" />
                    <span className="font-medium">{formData.cv.name}</span>
                    <span className="text-xs text-gray-500 mt-1">Click or drag to replace</span>
                  </div>
                ) : (
                  <>
                    <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600 justify-center">
                      <span className="relative rounded-md font-medium text-naija-green hover:text-green-800 focus-within:outline-none">
                        <span>Upload a file</span>
                      </span>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PDF up to 5MB</p>
                  </>
                )}
                <input 
                  id="cv-upload" 
                  name="cv-upload" 
                  type="file" 
                  accept=".pdf"
                  className="sr-only" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg shadow-green-200/50 text-base font-bold text-white bg-naija-green hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-naija-green transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Discover Opportunities →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
