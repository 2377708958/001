import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Cpu,
  Film,
  Home,
  Layers3,
  Mail,
  MapPin,
  MessageCircle,
  Play,
  Sparkles,
  UserRound,
  Wand2,
  X,
} from 'lucide-react';
import Grainient from './components/Grainient';
import BorderGlow from './components/BorderGlow';
import AccordionGallery from './components/AccordionGallery';
import ClickSpark from './components/ClickSpark';
import './styles.css';

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;

const projects = [
  {
    title: '自制广告短片',
    tag: 'Commercial AI Video',
    image: asset('headphone-cover.jpg'),
    video: asset('project-commercial.mp4'),
    summary: '将产品设定、分镜画面、素材生成和视频制作串联为可复用流程，提升内容产出效率。',
    meta: ['Storyboard', 'AIGC Workflow', 'Post Process'],
  },
  {
    title: '仿真人短片镜头设计',
    tag: 'Realistic Narrative',
    image: asset('realistic-short.png'),
    video: asset('project-realistic.mp4'),
    summary: '围绕剧本需求拆解人物、场景和动作，优化提示词并统一画面质感，支撑 AI 短剧镜头交付。',
    meta: ['AI Video Tools', 'Prompt Design', 'Shot Iteration'],
  },
  {
    title: '动画短片视觉生成',
    tag: 'Anime Short Film',
    image: asset('anime-short.png'),
    video: asset('project-anime.mp4'),
    summary: '以角色一致性、场景气氛和镜头节奏为核心，完成从图像生成到动态化镜头的短片视觉制作。',
    meta: ['Midjourney', 'SD WebUI', 'ComfyUI'],
  },
];

const strengths = [
  {
    icon: Wand2,
    title: 'AI 视觉生成',
    text: '熟练使用 Midjourney、Banana、RunningHub、Updream 等商用 AI 创作工具，能快速建立画面方向。',
  },
  {
    icon: Cpu,
    title: '开源工作流搭建',
    text: '掌握 SD WebUI 与 ComfyUI 的部署、节点工作流和模型组合，能为不同项目定制生成链路。',
  },
  {
    icon: Film,
    title: 'AI 视频全流程',
    text: '覆盖剧本拆解、提示词优化、角色一致性、图片动态化和镜头交付，兼顾技术执行与内容表达。',
  },
  {
    icon: Layers3,
    title: '空间与设计基础',
    text: '环境艺术设计背景，熟悉 PS、CAD、SketchUp、3Dmax、Lumion，具备构图、空间和审美判断。',
  },
];

const workflowItems = [
  {
    title: '角色与场景生成',
    label: 'Visual Development',
    text: '从剧本信息出发建立角色、场景、光线与材质基准，持续优化提示词和视觉方向。',
  },
  {
    title: '节点工作流搭建',
    label: 'ComfyUI Pipeline',
    text: '通过 SD WebUI 与 ComfyUI 组合模型、节点和参数，将试验结果沉淀为可复用流程。',
  },
  {
    title: '镜头动态化交付',
    label: 'Motion Delivery',
    text: '统一人物一致性与镜头质感，完成图片动态化、短剧镜头生成和迭代交付。',
  },
];

const processShots = [
  {
    title: '动画镜头动态化',
    label: 'Anime Motion / 01',
    image: asset('workflow-02.png'),
  },
  {
    title: '仿真人镜头制作',
    label: 'Realistic Motion / 02',
    image: asset('workflow-01.png'),
  },
  {
    title: '人物动作与片段编排',
    label: 'Shot Iteration / 03',
    image: asset('process-realistic-02.png'),
  },
  {
    title: '角色与场景提示词库',
    label: 'Prompt Library / 04',
    image: asset('prompt-process-01.png'),
  },
  {
    title: '镜头单元拆解过程',
    label: 'Shot Planning / 05',
    image: asset('prompt-process-02.png'),
  },
  {
    title: '提示词结构化生成',
    label: 'Prompt Assembly / 06',
    image: asset('prompt-process-03.png'),
  },
];

const sectionNav = [
  ['01', '首页', '#home'],
  ['02', '经历', '#profile'],
  ['03', '项目', '#projects'],
  ['04', '优势', '#strengths'],
  ['05', '联系', '#contact'],
];

const contentGrainientProps = {
  color1: '#123f3d',
  color2: '#318481',
  color3: '#04090d',
  timeSpeed: 0.42,
  colorBalance: -0.15,
  warpStrength: 1.0,
  warpFrequency: 5.0,
  warpSpeed: 2.8,
  warpAmplitude: 45.0,
  blendAngle: 0.0,
  blendSoftness: 0.32,
  rotationAmount: 500.0,
  noiseScale: 2.0,
  grainAmount: 0.1,
  grainScale: 2.0,
  grainAnimated: false,
  contrast: 1.2,
  gamma: 1.0,
  saturation: 1.0,
  centerX: 0.12,
  centerY: 0.0,
  zoom: 0.78,
};

const cardGlowProps = {
  edgeSensitivity: 28,
  glowColor: '267 82 80',
  backgroundColor: 'transparent',
  glowRadius: 22,
  glowIntensity: 0.78,
  coneSpread: 18,
  colors: ['#6bb9ff', '#fff1c2', '#c58cff'],
  fillOpacity: 0,
};

function TouchSpotlightText({ children }) {
  const spotlightRef = React.useRef(null);

  const clearSpotlight = React.useCallback(() => {
    const node = spotlightRef.current;
    if (node) node.style.setProperty('--spot-opacity', '0');
  }, []);

  const updateSpotlight = React.useCallback((event) => {
    const node = spotlightRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const isInside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;

    if (!isInside) {
      clearSpotlight();
      return;
    }

    node.style.setProperty('--spot-x', `${x}px`);
    node.style.setProperty('--spot-y', `${y}px`);
    node.style.setProperty('--spot-opacity', '1');
  }, [clearSpotlight]);

  return (
    <span
      ref={spotlightRef}
      className="hero-spotlight"
      onPointerEnter={updateSpotlight}
      onPointerMove={updateSpotlight}
      onPointerDown={updateSpotlight}
      onPointerLeave={clearSpotlight}
      onPointerUp={clearSpotlight}
      onPointerCancel={clearSpotlight}
    >
      {children}
      <span className="hero-spotlight__glow" aria-hidden="true">{children}</span>
    </span>
  );
}

function SpotlightImage({ baseImage, revealImage, alt }) {
  const imageRef = React.useRef(null);
  const activeRef = React.useRef(false);
  const [active, setActive] = useState(false);

  const clearSpotlight = React.useCallback(() => {
    activeRef.current = false;
    setActive(false);
    imageRef.current?.style.removeProperty('--spot-x');
    imageRef.current?.style.removeProperty('--spot-y');
  }, []);

  const updateSpotlight = React.useCallback((event) => {
    if (event.pointerType === 'touch' && !activeRef.current) return;
    if (event.pointerType === 'mouse' && !activeRef.current) {
      activeRef.current = true;
      setActive(true);
    }
    const node = imageRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    node.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  }, []);

  const startSpotlight = React.useCallback((event) => {
    activeRef.current = true;
    setActive(true);
    if (event.pointerType === 'touch') {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    updateSpotlight(event);
  }, [updateSpotlight]);

  return (
    <BorderGlow
      {...cardGlowProps}
      as="div"
      borderRadius={15}
      ref={imageRef}
      className={`profile-spotlight ${active ? 'is-active' : ''}`}
      onPointerMove={updateSpotlight}
      onPointerEnter={(event) => event.pointerType === 'mouse' && startSpotlight(event)}
      onPointerDown={startSpotlight}
      onPointerUp={clearSpotlight}
      onPointerCancel={clearSpotlight}
      onPointerLeave={(event) => event.pointerType === 'mouse' && clearSpotlight()}
      role="img"
      aria-label={alt}
    >
      <img className="profile-spotlight__base" src={baseImage} alt={alt} draggable="false" />
      <img className="profile-spotlight__reveal" src={revealImage} alt="" aria-hidden="true" draggable="false" />
    </BorderGlow>
  );
}

function ProjectCard({ project, onOpen }) {
  return (
    <BorderGlow {...cardGlowProps} as="article" className="project-card" borderRadius={18}>
      <div className="project-card__clip">
        <img src={project.image} alt={`${project.title}视频封面`} />
        <div className="project-shade" />
        <div className="project-live"><i />Watch Full Film</div>
        <button
          className="project-play"
          type="button"
          onClick={() => onOpen(project)}
          aria-label={`播放${project.title}`}
          title="播放完整视频"
        >
          <Play size={20} fill="currentColor" />
        </button>
        <div className="project-info"><span>{project.tag}</span><h3>{project.title}</h3><p>{project.summary}</p><div className="project-meta">{project.meta.map((item) => <small key={item}>{item}</small>)}</div></div>
      </div>
    </BorderGlow>
  );
}

function MediaViewer({ item, onClose, onNavigate }) {
  useEffect(() => {
    if (!item) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (item.type === 'image' && event.key === 'ArrowLeft') onNavigate(-1);
      if (item.type === 'image' && event.key === 'ArrowRight') onNavigate(1);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose, onNavigate]);

  if (!item) return null;

  return (
    <div className="media-viewer" role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="media-viewer__backdrop" onClick={onClose} aria-hidden="true" />
      <div className={`media-viewer__stage media-viewer__stage--${item.type}`}>
        <button className="media-viewer__close" type="button" onClick={onClose} aria-label="关闭查看器" title="关闭">
          <X size={22} />
        </button>

        <div className="media-viewer__frame">
          {item.type === 'video' ? (
            <video
              key={item.video}
              className="media-viewer__media"
              src={item.video}
              poster={item.image}
              controls
              autoPlay
              playsInline
              preload="metadata"
              controlsList="nodownload"
            />
          ) : (
            <img className="media-viewer__media" src={item.image} alt={item.title} />
          )}
        </div>

        {item.type === 'image' && (
          <>
            <button className="media-viewer__nav media-viewer__nav--previous" type="button" onClick={() => onNavigate(-1)} aria-label="查看上一张" title="上一张">
              <ChevronLeft size={26} />
            </button>
            <button className="media-viewer__nav media-viewer__nav--next" type="button" onClick={() => onNavigate(1)} aria-label="查看下一张" title="下一张">
              <ChevronRight size={26} />
            </button>
          </>
        )}

        <div className="media-viewer__caption">
          <span>{item.type === 'video' ? item.tag : item.label}</span>
          <strong>{item.title}</strong>
          {item.type === 'image' && <small>0{item.index + 1} / 0{processShots.length}</small>}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [viewer, setViewer] = useState(null);

  useEffect(() => {
    const root = document.querySelector('.site-shell');
    const sections = [...document.querySelectorAll('.scene:not(.hero)')];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const compact = window.matchMedia('(max-width: 720px)').matches;
    const revealSelectors = [
      '.profile-block',
      '.profile-spotlight',
      '.ai-perspective',
      '.capability-strip article',
      '.project-card',
      '.workflow-title',
      '.workflow-list article',
      '.process-accordion',
      '.strength-card',
      '.strengths-statement',
      '.contact-main > *',
      '.contact-options > *',
      '.contact-inner footer',
    ];

    document.documentElement.classList.add('motion-ready');

    sections.forEach((section) => {
      const heading = section.querySelector('.scene-heading h2, .contact-main h2');
      const kicker = section.querySelector('.scene-heading > span, .split-heading > div > span, .contact-main > span');
      heading?.classList.add('motion-heading');
      kicker?.classList.add('motion-kicker');

      const items = [...section.querySelectorAll(revealSelectors.join(','))]
        .filter((item) => item !== heading && item !== kicker);
      items.forEach((item, index) => {
        item.classList.add('motion-item');
        item.style.setProperty('--motion-index', index);
      });
    });

    if (reduceMotion) {
      root?.classList.add('opening-live', 'opening-complete');
      sections.forEach((section) => section.classList.add('is-inview'));
      return () => document.documentElement.classList.remove('motion-ready');
    }

    let openingFrame = requestAnimationFrame(() => {
      openingFrame = requestAnimationFrame(() => root?.classList.add('opening-live'));
    });
    const openingTimer = window.setTimeout(() => root?.classList.add('opening-complete'), 2800);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-inview');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: compact ? '0px 0px -8% 0px' : '0px 0px -14% 0px', threshold: compact ? 0.05 : 0.09 });
    sections.forEach((section) => observer.observe(section));

    const parallaxNodes = [...document.querySelectorAll('.project-card__clip > img, .profile-spotlight img')];
    let scrollFrame = 0;
    const updateParallax = () => {
      scrollFrame = 0;
      const viewportHeight = window.innerHeight || 1;
      const amplitude = compact ? 8 : 24;
      parallaxNodes.forEach((node) => {
        const rect = node.parentElement.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > viewportHeight + 100) return;
        const progress = (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight;
        node.style.setProperty('--scroll-shift', `${Math.max(-amplitude, Math.min(amplitude, progress * -amplitude)).toFixed(2)}px`);
      });
    };
    const requestParallax = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateParallax);
    };
    updateParallax();
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax, { passive: true });

    return () => {
      cancelAnimationFrame(openingFrame);
      cancelAnimationFrame(scrollFrame);
      window.clearTimeout(openingTimer);
      observer.disconnect();
      window.removeEventListener('scroll', requestParallax);
      window.removeEventListener('resize', requestParallax);
      document.documentElement.classList.remove('motion-ready');
    };
  }, []);

  const closeViewer = React.useCallback(() => setViewer(null), []);
  const openProject = (project) => setViewer({ type: 'video', ...project });
  const openProcessShot = (index) => setViewer({ type: 'image', ...processShots[index], index });
  const navigateProcessShots = React.useCallback((direction) => {
    setViewer((current) => {
      if (!current || current.type !== 'image') return current;
      const index = (current.index + direction + processShots.length) % processShots.length;
      return { type: 'image', ...processShots[index], index };
    });
  }, []);

  return (
    <ClickSpark sparkColor="#59d8d0" sparkSize={9} sparkRadius={24} sparkCount={8} duration={520} extraScale={1.1}>
    <main className="site-shell">
      <div className="opening-curtain" aria-hidden="true"><span /><span /></div>
      <header className="topbar">
        <a className="brand" href="#home"><span className="brand-mark">YXK</span><span>AI Video Designer</span></a>
        <nav className="desktop-nav" aria-label="主导航">
          <a href="#profile">个人经历</a>
          <a href="#projects">精选项目</a>
          <a href="#strengths">个人优势</a>
          <a href="#contact">联系合作</a>
        </nav>
        <a className="topbar-contact" href="#contact"><Mail size={17} /><span>Contact</span></a>
      </header>

      <aside className="section-rail" aria-label="章节导航">
        {sectionNav.map(([number, label, href]) => <a href={href} key={href}><span>{number}</span><strong>{label}</strong></a>)}
      </aside>

      <nav className="mobile-nav" aria-label="移动端导航">
        <a href="#home"><Home size={19} /><span>首页</span></a>
        <a href="#profile"><UserRound size={19} /><span>经历</span></a>
        <a href="#projects"><Clapperboard size={19} /><span>项目</span></a>
        <a href="#contact"><Mail size={19} /><span>联系</span></a>
      </nav>

      <section className="hero scene" id="home">
        <video className="hero-video" src={asset('hero-highway.mp4')} autoPlay muted loop playsInline preload="auto" />
        <div className="hero-scrim" />
        <div className="scene-inner hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={15} />AIGC VIDEO DESIGN / GUANGZHOU</div>
            <h1><span>于效宽 / YU XIAOKUAN</span><TouchSpotlightText>AI 视频设计师</TouchSpotlightText></h1>
            <p className="hero-subline">AI VIDEO DESIGNER / AIGC VISUAL WORKFLOW</p>
            <p className="hero-statement">让生成技术成为可交付的镜头语言。</p>
            <div className="hero-actions"><a className="primary-action" href="#projects"><Play size={18} fill="currentColor" />查看精选项目</a><a className="ghost-action" href="#profile">了解个人经历<ArrowUpRight size={18} /></a></div>
          </div>
        </div>
        <a className="scroll-cue" href="#profile"><span>Scroll</span><i /></a>
      </section>

      <section className="profile-scene scene" id="profile">
        <Grainient {...contentGrainientProps} className="scene-grainient" />
        <div className="scene-overlay" />
        <div className="scene-inner profile-inner">
          <div className="scene-heading">
            <span>02 / Profile</span>
            <h2>个人经历</h2>
            <p className="profile-subtitle">从空间设计转向 AI 视频，<br />把审美判断落到镜头里</p>
          </div>
          <div className="profile-stage">
            <div className="profile-grid">
              <article className="profile-block profile-block--overview">
                <span className="profile-block__label">01 / Overview</span>
                <div className="profile-copy">
                  <p className="lead">环境艺术设计本科背景，现以 AI 视频制作为核心方向。曾在文化传媒公司负责 AI 短剧与二次元漫剧视觉素材制作。</p>
                  <p>使用 Midjourney、SD WebUI、ComfyUI 生成场景与人物原画，并通过 AI 视频工具完成图片动态化与短剧镜头生成。过去的室内设计经历，让我对空间、材质、光线和画面秩序保持长期训练。</p>
                </div>
              </article>
              <article className="profile-block profile-block--experience">
                <span className="profile-block__label">02 / Experience</span>
                <div className="career-lines">
                  <div><span>AI 视频制作</span><strong>文化传媒公司 / 短剧与漫剧视觉</strong></div>
                </div>
              </article>
              <SpotlightImage baseImage={asset('spotlight-base.jpg')} revealImage={asset('spotlight-reveal.png')} alt="AI 视频设计工作场景" />
              <div className="ai-perspective">
                <div className="ai-perspective__title">
                  <span>AI &amp; Creative Judgement</span>
                  <h3>我对 AI 与内容创作的理解</h3>
                </div>
                <div className="ai-perspective__copy">
                  <p>在我眼中，AI 正在显著改变内容创作行业。它可以快速生成画面、镜头分镜和脚本初稿，缩短前期创意迭代周期。在制作作品时，我会使用 AI 完成镜头与画面的初步生成，再人工调整提示词、修正构图和光影，统一画面风格；同时尽量保证人物与场景的一致性，维持镜头之间的连贯，减少割裂感。</p>
                  <p>但 AI 很难自动理解叙事逻辑与人物情绪，也容易出现画面穿帮和风格割裂，不能直接输出合格成品。因此，AI 更适合承担初稿生成，核心的叙事逻辑、镜头语言与产品表达仍然需要由人主导。我认为，当前 AI 创作对个人审美提出了更高要求，创作者的审美判断也直接决定了最终视频质量的上限。</p>
                </div>
              </div>
            </div>
          </div>
          <div className="profile-bottom">
            <div className="capability-strip">
              {strengths.slice(0, 3).map(({ icon: Icon, title, text }) => <BorderGlow {...cardGlowProps} as="article" borderRadius={14} key={title}><Icon size={24} /><h3>{title}</h3><p>{text}</p></BorderGlow>)}
            </div>
          </div>
        </div>
      </section>

      <section className="projects-scene scene" id="projects">
        <Grainient {...contentGrainientProps} className="scene-grainient" />
        <div className="scene-overlay" />
        <div className="scene-inner projects-inner">
          <div className="scene-heading split-heading"><div><span>03 / Selected Projects</span><h2>精选项目</h2></div><p>从角色、场景、提示词到动态镜头，展示 AI 视频设计中最关键的视觉判断与制作方法。</p></div>
          <div className="project-row">{projects.map((project) => <ProjectCard project={project} onOpen={openProject} key={project.title} />)}</div>
          <div className="workflow-band">
            <div className="workflow-title"><span>Workflow Evidence</span><h3>把灵感变成可复用流程</h3></div>
            <div className="workflow-list">{workflowItems.map((item, index) => <article key={item.title}><span>0{index + 1} / {item.label}</span><h4>{item.title}</h4><p>{item.text}</p></article>)}</div>
            <AccordionGallery
              items={processShots}
              defaultIndex={1}
              height={500}
              gap={12}
              radius={10}
              expandRatio={0.52}
              parallax={0.5}
              tilt={4}
              glowProps={cardGlowProps}
              onItemOpen={openProcessShot}
              className="process-accordion"
            />
          </div>
        </div>
      </section>

      <section className="strengths-scene scene" id="strengths">
        <Grainient {...contentGrainientProps} className="scene-grainient" />
        <div className="scene-overlay" />
        <div className="scene-inner strengths-inner">
          <div className="scene-heading split-heading"><div><span>04 / Strengths</span><h2>个人优势</h2></div><p>技术工具只是起点，我更关注审美判断、镜头统一与流程复用，让每次生成都能向交付推进。</p></div>
          <div className="strength-grid">{strengths.map(({ icon: Icon, title, text }, index) => <BorderGlow {...cardGlowProps} as="article" className="strength-card" borderRadius={14} key={title}><div className="strength-number">0{index + 1}</div><Icon size={28} /><h3>{title}</h3><p>{text}</p></BorderGlow>)}</div>
          <div className="strengths-statement"><span>Design Background × AIGC Workflow</span><strong>空间、材质、光线和构图训练，<br />转化为更稳定的 AI 影像判断。</strong></div>
        </div>
      </section>

      <section className="contact-scene scene" id="contact">
        <Grainient {...contentGrainientProps} className="scene-grainient" />
        <div className="scene-overlay contact-overlay" />
        <div className="scene-inner contact-inner">
          <div className="contact-main">
            <span>05 / Contact</span>
            <h2>一起把 AI 影像想法<br />推进到可交付版本。</h2>
            <p>当前开放 AI 短剧视觉、广告短片、角色与场景生成、AIGC 工作流搭建相关合作。</p>
            <div className="contact-details"><div><MapPin size={18} /><span>广州 / 支持远程协作</span></div><div><Mail size={18} /><span>邮箱：待补充</span></div><div><MessageCircle size={18} /><span>微信：待补充</span></div></div>
          </div>
          <div className="contact-options">
            <BorderGlow {...cardGlowProps} as="a" borderRadius={8} href="mailto:example@example.com"><Mail size={25} /><span><small>Email</small>发送合作邮件</span><ArrowUpRight size={20} /></BorderGlow>
            <BorderGlow {...cardGlowProps} as="a" borderRadius={8} href="#projects"><Clapperboard size={25} /><span><small>Projects</small>再次查看项目</span><ArrowUpRight size={20} /></BorderGlow>
            <BorderGlow {...cardGlowProps} as="a" borderRadius={8} href="#home"><Sparkles size={25} /><span><small>Top</small>回到网站首页</span><ArrowUpRight size={20} /></BorderGlow>
          </div>
          <footer><span>YXK / AI VIDEO DESIGNER</span><span>Portfolio 2026</span></footer>
        </div>
      </section>
      <MediaViewer item={viewer} onClose={closeViewer} onNavigate={navigateProcessShots} />
    </main>
    </ClickSpark>
  );
}

createRoot(document.getElementById('root')).render(<App />);
