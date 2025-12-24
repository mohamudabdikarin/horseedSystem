import { Link } from 'react-router-dom';
import { FaArrowRight, FaChevronUp, FaMapMarkerAlt, FaEnvelope, FaPhone } from 'react-icons/fa';
import { Users, GraduationCap, BookOpen } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
// Import images from src/assets for proper bundling
import hero from '../assets/images/school-exterior.jpeg';
import labs from '../assets/images/laboratory-tasks.jpeg';
import scienceLab from '../assets/images/science-lab.jpeg';
import xafladHidaha from '../assets/images/xaflad-hidaha.jpeg';
import xafladQelinjebin from '../assets/images/xaflad-qelinjebin.jpeg';
import qalinjebin from '../assets/images/qalinjebin-dufcad6.jpeg';
import gradPortrait from '../assets/images/grad-portrait-1.jpeg';
import spinalCord from '../assets/images/spinal-cord.jpeg';
import girlspicture from '../assets/images/graduated-students.jpeg';
import gifts from '../assets/images/gifts.jpeg';
import qelinjebinArday from '../assets/images/qelinjebin-arday.jpeg';
import competitions from '../assets/images/competitions.jpg';
import studentsCompetition from '../assets/images/students-competition.jpg';
import teachersDay from '../assets/images/teachers-day.jpg';
import depofSciencethumbn from '../assets/images/thumbnail-depOfscience.png';
import logo from '../assets/images/logo.png';
import engMohamthumbn from '../assets/images/engMohamed-thumbn.png';
import  engMohamedvideo from '../assets/videos/academic-excellence.mp4';
import depsciencevideo from '../assets/videos/science-dep.mp4'
const LandingPage = () => {
  // Scroll to top state
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Monitor scroll position for scroll-to-top button
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      setShowScrollTop(scrollTop > 300); // Show button after scrolling 300px
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll to top function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  // Animated counter hook
  const useAnimatedCounter = (end, duration = 2000, start = 0) => {
    const [count, setCount] = useState(start);
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
      if (!hasAnimated) {
        let startTime;
        const animate = (currentTime) => {
          if (!startTime) startTime = currentTime;
          const progress = Math.min((currentTime - startTime) / duration, 1);
          
          setCount(Math.floor(progress * (end - start) + start));
          
          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            setHasAnimated(true);
          }
        };
        
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries[0].isIntersecting) {
              requestAnimationFrame(animate);
              observer.disconnect();
            }
          },
          { threshold: 0.1 }
        );
        
        const element = document.getElementById('stats-section');
        if (element) observer.observe(element);
        
        return () => observer.disconnect();
      }
    }, [end, duration, start, hasAnimated]);

    return count;
  };

  // Counter component
  const AnimatedCounter = ({ end, suffix = '', prefix = '', duration = 2000 }) => {
    const count = useAnimatedCounter(end, duration);
    return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
  };

  // Zoom animation component for images
  const ZoomImage = ({ src, alt, className = '', containerClassName = '', children }) => {
    const [isVisible, setIsVisible] = useState(false);
    const imgRef = useRef(null);

    useEffect(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsVisible(true);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '50px' }
      );

      if (imgRef.current) {
        observer.observe(imgRef.current);
      }

      return () => observer.disconnect();
    }, []);

    return (
      <div ref={imgRef} className={`relative overflow-hidden ${containerClassName}`}>
        <img 
          src={src} 
          alt={alt} 
          className={`
            ${className}
            transition-all duration-[2000ms] ease-out
            ${isVisible 
              ? 'transform scale-100 opacity-100' 
              : 'transform scale-125 opacity-0'
            }
          `}
        />
        {children}
      </div>
    );
  };

  // Video Slider Component
  const VideoSlider = () => {
    const [currentVideo, setCurrentVideo] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const videoRef = useRef(null);
    const containerRef = useRef(null);

    // Sample video data - replace with actual video URLs
    const videos = [
      {
        id: 1,
        title: "Department of Science Study",
        description: "Experience the vibrant community and activities",
        videoUrl: {depsciencevideo}, 
        thumbnail: depofSciencethumbn
      },
      {
        id: 2,
        title: "Academic Excellence",
        description: "Discover our innovative teaching methods",
        videoUrl: {engMohamedvideo}, // Local video file
        thumbnail: engMohamthumbn
      }
    ];

    // Intersection Observer to detect when video section is visible
    useEffect(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            setIsVisible(entry.isIntersecting);
            
            if (videoRef.current) {
              if (entry.isIntersecting) {
                // Play video when section is visible
                videoRef.current.play().catch(console.error);
              } else {
                // Pause video when section is not visible
                videoRef.current.pause();
              }
            }
          });
        },
        { 
          threshold: 0.3, // Trigger when 30% of the video is visible
          rootMargin: '0px 0px -100px 0px' // Add some margin to trigger earlier
        }
      );

      if (containerRef.current) {
        observer.observe(containerRef.current);
      }

      return () => {
        if (containerRef.current) {
          observer.unobserve(containerRef.current);
        }
      };
    }, []);

    // Auto-advance to next video (only when visible)
    useEffect(() => {
      if (!isVisible) return;

      const interval = setInterval(() => {
        setCurrentVideo((prev) => (prev + 1) % videos.length);
      }, 60000); 

      return () => clearInterval(interval);
    }, [videos.length, isVisible]);

    // Handle video change - restart playback if visible
    useEffect(() => {
      if (videoRef.current && isVisible) {
        videoRef.current.play().catch(console.error);
      }
    }, [currentVideo, isVisible]);

    // Handle video end to advance to next
    const handleVideoEnd = () => {
      setCurrentVideo((prev) => (prev + 1) % videos.length);
    };

    return (
      <div ref={containerRef} className="relative max-w-5xl mx-auto">
        {/* Main Video Player */}
        <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl bg-primary-900">
          <video
            ref={videoRef}
            key={videos[currentVideo].id}
            className="w-full h-full object-cover"
            controls
            playsInline
            onEnded={handleVideoEnd}
          >
            <source src={videos[currentVideo].videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          
          {/* Video Overlay Info */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-8">
            <h3 className="text-white text-2xl font-bold mb-2">{videos[currentVideo].title}</h3>
            <p className="text-white/80 text-sm">{videos[currentVideo].description}</p>
          </div>

          {/* Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div 
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${((currentVideo + 1) / videos.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Video Thumbnails */}
        <div className="flex justify-center gap-4 mt-8">
          {videos.map((video, index) => (
            <button
              key={video.id}
              onClick={() => setCurrentVideo(index)}
              className={`relative w-24 h-16 rounded-xl overflow-hidden transition-all duration-300 ${
                index === currentVideo 
                  ? 'ring-4 ring-primary shadow-lg scale-105' 
                  : 'opacity-60 hover:opacity-80'
              }`}
            >
              <img 
                src={video.thumbnail} 
                alt={video.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20" />
              {index === currentVideo && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Navigation Dots */}
        <div className="flex justify-center gap-2 mt-6">
          {videos.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentVideo(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentVideo 
                  ? 'bg-primary scale-125' 
                  : 'bg-neutral-300 hover:bg-neutral-400'
              }`}
            />
          ))}
        </div>
      </div>
    );
  };
  

  return (
    <div className="min-h-screen bg-background text-neutral-800 font-sans">
      {/* --- NAVIGATION --- */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <img src={logo} alt="Logo" className="h-16 w-auto" />
             <span className="font-bold text-xl tracking-tight text-primary-800">HORSEED <span className="text-primary">ACADEMY</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-neutral-600">
            <a href="#stories" className="hover:text-primary transition-colors">Campus Life</a>
            <Link 
              to="/verify" 
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border-2 border-secondary/30 bg-secondary/5 text-secondary-700 hover:border-secondary hover:bg-secondary hover:text-white transition-all duration-300 shadow-sm hover:shadow-lg group"
            >
              <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Verify Certificate
            </Link>
            <Link to="/login" className="px-6 py-2.5 bg-primary text-white rounded-full hover:bg-primary-700 shadow-lg shadow-primary/20 transition-all">Login</Link>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative pt-16 pb-12 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div className="z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-50 text-primary text-xs font-bold uppercase tracking-wider mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Now Enrolling for 2026
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold text-primary-900 leading-[1.1] mb-6">
              Empowering Minds, <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Building Futures.</span>
            </h1>
            <p className="text-lg text-neutral-600 mb-10 leading-relaxed max-w-xl">
              Access your student portal, verify academic credentials, and explore our world-class facilities. Join Somalia's premier academy for academic excellence and leadership.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link 
                to="/login" 
                className="px-8 py-4 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl"
              >
                Student Portal <FaArrowRight size={14}/>
              </Link>
              <Link 
                to="/verify" 
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-secondary-50 to-accent-50 text-secondary-700 border-2 border-secondary/20 rounded-xl font-bold hover:from-secondary hover:to-secondary-600 hover:text-white hover:border-secondary transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-secondary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <svg className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="relative z-10">Verify Certificate</span>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full animate-pulse group-hover:animate-bounce"></div>
              </Link>
            </div>
          </div>
          <div className="relative">
            <ZoomImage
              src={hero}
              alt="Horseed Academy Exterior"
              className="w-full h-[500px] object-cover"
              containerClassName="relative rounded-3xl overflow-hidden shadow-2xl border-[8px] border-white rotate-2"
            >
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl max-w-[240px] -rotate-3 border border-neutral-100">
                <div className="flex gap-1 text-accent-400 mb-2">
                  {[...Array(5)].map((_, i) => <span key={i}>★</span>)}
                </div>
                <p className="text-sm font-medium text-primary-800 italic">"The best decision for my daughter's future. The results speak for themselves."</p>
                <p className="text-xs text-neutral-400 mt-2 font-bold">— Parent Review</p>
              </div>
            </ZoomImage>
          </div>
        </div>
      </header>

      {/* --- BENTO GRID: LIFE AT HORSEED --- */}
      <section id="stories" className="pt-12 pb-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Life at Horseed Stories</h2>
            <p className="text-neutral-500">Experience the daily journey of our students</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-fr">
            {/* Science Lab */}
            <ZoomImage
              src={scienceLab}
              alt="Science Laboratory"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-2 rounded-3xl overflow-hidden group relative min-h-[200px] lg:min-h-[400px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-6">
                <span className="text-white font-bold">Science Labs</span>
              </div>
            </ZoomImage>
            
            {/* Main Classroom */}
            <ZoomImage
              src={girlspicture}
              alt="Laboratory Tasks"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-2 lg:col-span-2 lg:row-span-2 rounded-3xl overflow-hidden group relative min-h-[200px] lg:min-h-[400px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-8">
                <div>
                  <h3 className="text-white text-2xl font-bold mb-2">Graduation Day</h3>
                 
                </div>
              </div>
            </ZoomImage>
            
            {/* Graduation Ceremony */}
            <ZoomImage
              src={xafladQelinjebin}
              alt="Graduation Ceremony"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Teachers</span>
              </div>
            </ZoomImage>
            
           
            
            {/* Cultural Events */}
            <ZoomImage
              src={xafladHidaha}
              alt="Cultural Events"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Cultural Events</span>
              </div>
            </ZoomImage>
            
            {/* Academic Excellence */}
            <ZoomImage
              src={qalinjebin}
              alt="Academic Excellence"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Excellence</span>
              </div>
            </ZoomImage>
            
            {/* Student Life */}
            <ZoomImage
              src={spinalCord}
              alt="Medical Studies"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Medical Studies</span>
              </div>
            </ZoomImage>
            
            {/* Achievements */}
            <ZoomImage
              src={gradPortrait}
              alt="Graduate Success"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Graduate Success</span>
              </div>
            </ZoomImage>

            {/* Stats Card */}
            <div className="sm:col-span-1 lg:col-span-1 lg:row-span-1 bg-primary rounded-3xl p-6 lg:p-8 text-white flex flex-col justify-center min-h-[200px]">
              <Users size={32} className="mb-4 text-accent" />
              <h4 className="text-2xl lg:text-3xl font-bold text-white italic">500+</h4>
              <p className="text-accent-100 font-medium text-sm">Active Students</p>
            </div>

            {/* Competitions */}
            <ZoomImage
              src={competitions}
              alt="Academic Competitions"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-2 lg:col-span-2 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-6">
                <div>
                  <h3 className="text-white text-lg lg:text-xl font-bold mb-1">Academic Competitions</h3>
                  <p className="text-white/80 text-sm">Students excel in national and international competitions.</p>
                </div>
              </div>
            </ZoomImage>

            {/* Student Life Activities */}
            <ZoomImage
              src={qelinjebinArday}
              alt="Student Activities"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Student Life</span>
              </div>
            </ZoomImage>

            {/* Teachers Day */}
            <ZoomImage
              src={teachersDay}
              alt="Teachers Day Celebration"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Teachers Day</span>
              </div>
            </ZoomImage>

            {/* Awards & Gifts */}
            <ZoomImage
              src={gifts}
              alt="Awards & Recognition"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Awards</span>
              </div>
            </ZoomImage>

            {/* Students Competition */}
            <ZoomImage
              src={studentsCompetition}
              alt="Students in Competition"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              containerClassName="sm:col-span-1 lg:col-span-1 lg:row-span-1 rounded-3xl overflow-hidden group relative min-h-[200px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                <span className="text-white font-bold text-sm">Competitions</span>
              </div>
            </ZoomImage>
          </div>
        </div>
      </section>

      {/* --- VIDEO SHOWCASE SECTION --- */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-primary-900">Experience Our Campus</h2>
            <p className="text-neutral-600 text-lg">Take a virtual tour through our facilities and student life</p>
          </div>
          
          <VideoSlider />
        </div>
      </section>

      {/* --- STATISTICS SECTION --- */}
      <section id="stats-section" className="py-12 bg-gradient-to-br from-accent-50 to-secondary-50">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2 text-primary-900">Our Impact in Numbers</h2>
            <p className="text-neutral-600">Building excellence through education and community</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Graduated Students */}
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 text-center group">
              <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-100 transition-colors">
                <GraduationCap size={24} className="text-primary-600" />
              </div>
              <div className="text-3xl font-extrabold text-primary-900 mb-1">
                <AnimatedCounter end={2847} suffix="+" />
              </div>
              <p className="text-neutral-600 font-semibold text-sm">Graduated Students</p>
              <p className="text-neutral-400 text-xs mt-1">Since 2010</p>
            </div>

            {/* Departments */}
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 text-center group">
              <div className="w-12 h-12 bg-secondary-50 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-secondary-100 transition-colors">
                <BookOpen size={24} className="text-secondary-600" />
              </div>
              <div className="text-3xl font-extrabold text-primary-900 mb-1">
                <AnimatedCounter end={10} />
              </div>
              <p className="text-neutral-600 font-semibold text-sm">Academic Departments</p>
              <p className="text-neutral-400 text-xs mt-1">Specialized programs</p>
            </div>

            {/* Years of Excellence */}
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 text-center group">
              <div className="w-12 h-12 bg-accent-50 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-accent-100 transition-colors">
                <span className="text-2xl font-bold text-secondary-600">15</span>
              </div>
              <div className="text-3xl font-extrabold text-primary-900 mb-1">
                <AnimatedCounter end={15} suffix="+" />
              </div>
              <p className="text-neutral-600 font-semibold text-sm">Years of Excellence</p>
              <p className="text-neutral-400 text-xs mt-1">Established 2010</p>
            </div>
          </div>
        </div>
      </section>



      {/* --- FOOTER --- */}
      <footer className="bg-primary-900 text-white pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Brand Section */}
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <img src={logo} alt="Horseed Academy Logo" className="h-10 w-auto" />
                <div>
                  <span className="font-bold text-lg text-white">HORSEED</span>
                  <p className="text-accent text-sm font-semibold">ACADEMY</p>
                </div>
              </div>
              <p className="text-neutral-300 text-sm leading-relaxed mb-4">
                Leading the way in academic excellence and innovation in Somalia. Empowering minds, building futures since 2010.
              </p>
              <div className="flex gap-3">
                <a href="#" className="w-8 h-8 bg-primary-800 rounded-lg flex items-center justify-center hover:bg-secondary transition-colors">
                  <span className="text-sm font-bold">f</span>
                </a>
                <a href="#" className="w-8 h-8 bg-primary-800 rounded-lg flex items-center justify-center hover:bg-secondary transition-colors">
                  <span className="text-sm font-bold">t</span>
                </a>
                <a href="#" className="w-8 h-8 bg-primary-800 rounded-lg flex items-center justify-center hover:bg-secondary transition-colors">
                  <span className="text-sm font-bold">in</span>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold text-lg mb-4 text-white">Quick Access</h4>
              <ul className="space-y-3">
                <li>
                  <Link to="/login" className="text-neutral-300 hover:text-accent transition-colors flex items-center gap-2 text-sm">
                    <span className="w-1 h-1 bg-accent rounded-full"></span>
                    Student Portal
                  </Link>
                </li>
                <li>
                  <Link to="/verify" className="text-neutral-300 hover:text-accent transition-colors flex items-center gap-2 text-sm">
                    <span className="w-1 h-1 bg-accent rounded-full"></span>
                    Certificate Verification
                  </Link>
                </li>
                <li>
                  <a href="#stories" className="text-neutral-300 hover:text-accent transition-colors flex items-center gap-2 text-sm">
                    <span className="w-1 h-1 bg-accent rounded-full"></span>
                    Campus Life
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Information */}
            <div>
              <h4 className="font-bold text-lg mb-4 text-white">Contact Us</h4>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-4 h-4 bg-secondary rounded-lg flex items-center justify-center mt-0.5">
                    <FaMapMarkerAlt className="text-xs text-white" />
                  </div>
                  <div>
                    <p className="text-neutral-300 text-sm">Horseed Academy Campus</p>
                    <p className="text-neutral-400 text-sm">Mogadishu, Somalia</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-secondary rounded-lg flex items-center justify-center">
                    <FaEnvelope className="text-xs text-white" />
                  </div>
                  <a href="mailto:info@horseedacademy.edu" className="text-neutral-300 hover:text-accent transition-colors text-sm">
                    info@horseedacademy.edu
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-secondary rounded-lg flex items-center justify-center">
                    <FaPhone className="text-xs text-white" />
                  </div>
                  <a href="tel:+252123456789" className="text-neutral-300 hover:text-accent transition-colors text-sm">
                    +252 123 456 789
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-primary-700 text-center">
            <p className="text-neutral-400 text-sm">
              © {new Date().getFullYear()} Horseed Academy. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* --- SCROLL TO TOP BUTTON --- */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className={`fixed bottom-8 right-8 z-50 w-12 h-12 bg-primary text-white rounded-full shadow-lg hover:bg-primary-700 transition-all duration-300 flex items-center justify-center group hover:scale-110 ${
            showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          aria-label="Scroll to top"
        >
          <FaChevronUp 
            size={16} 
            className="transition-transform duration-300 group-hover:-translate-y-0.5" 
          />
        </button>
      )}
    </div>
  );
};

export default LandingPage;