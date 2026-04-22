/**
 * Concept Mapper - Interactive Learning Tool
 * Built for Agentathon 2026 - Education & Learning Category
 * Author: Andres Rovira (via Clawra)
 */

const http = require('http');
const url = require('url');

// Concept Node class
class ConceptNode {
  constructor(id, title, description, level = 0) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.level = level;
    this.connections = [];
    this.quiz = null;
  }
}

// Sample topics with complete data
const topics = {
  photosynthesis: {
    title: 'Photosynthesis',
    description: 'The process by which plants convert light energy into chemical energy (glucose).',
    nodes: [
      new ConceptNode('root', 'Photosynthesis', 'Process converting light energy into chemical energy (glucose).'),
      new ConceptNode('sunlight', 'Sunlight', 'The energy source that drives photosynthesis. Captured by chlorophyll.', 1),
      new ConceptNode('chlorophyll', 'Chlorophyll', 'Green pigment in chloroplasts that absorbs light energy.', 1),
      new ConceptNode('co2', 'Carbon Dioxide', 'Gas absorbed from air through stomata. Combined with water.', 1),
      new ConceptNode('water', 'Water', 'Absorbed by roots and transported to leaves. Provides hydrogen atoms.', 1),
      new ConceptNode('glucose', 'Glucose', 'Sugar molecule (C6H12O6) produced. Stores chemical energy.', 2),
      new ConceptNode('oxygen', 'Oxygen', 'Byproduct released into atmosphere through stomata.', 2),
      new ConceptNode('chloroplast', 'Chloroplast', 'Organelle where photosynthesis occurs. Contains chlorophyll.', 1),
      new ConceptNode('stomata', 'Stomata', 'Tiny pores on leaf surface. Open/close to control gas exchange.', 1)
    ],
    quiz: {
      question: 'What are the raw materials (reactants) of photosynthesis?',
      options: ['Glucose and oxygen', 'Carbon dioxide and water', 'Sunlight and chlorophyll', 'Oxygen and glucose'],
      correct: 1,
      explanation: 'Photosynthesis uses carbon dioxide (CO2) from air and water (H2O) from roots. These combine using light energy to produce glucose and oxygen.'
    }
  },
  machine_learning: {
    title: 'Machine Learning Basics',
    description: 'A subset of AI where systems learn from data without explicit programming.',
    nodes: [
      new ConceptNode('root', 'Machine Learning', 'A subset of AI where systems learn from data without explicit programming.'),
      new ConceptNode('supervised', 'Supervised Learning', 'Training with labeled data. Input-output pairs provided.', 1),
      new ConceptNode('unsupervised', 'Unsupervised Learning', 'Finding patterns in unlabeled data. No predefined outputs.', 1),
      new ConceptNode('reinforcement', 'Reinforcement Learning', 'Learning through trial and error with rewards/penalties.', 1),
      new ConceptNode('features', 'Features', 'Input variables or attributes used for prediction.', 1),
      new ConceptNode('labels', 'Labels', 'Output values or targets in supervised learning.', 2),
      new ConceptNode('training', 'Training Data', 'Dataset used to teach the model. Should be representative.', 2),
      new ConceptNode('testing', 'Testing Data', 'Held-out data for evaluating model performance.', 2),
      new ConceptNode('overfitting', 'Overfitting', 'Model memorizes training data but fails on new data.', 2),
      new ConceptNode('generalization', 'Generalization', 'Ability to perform well on unseen data.', 2)
    ],
    quiz: {
      question: 'What is overfitting in machine learning?',
      options: [
        'When a model is too simple',
        'When a model memorizes training data but fails on new data',
        'When training takes too long',
        'When the dataset is too small'
      ],
      correct: 1,
      explanation: 'Overfitting happens when a model learns the training data too specifically, including noise. It performs well on training data but poorly on new, unseen data.'
    }
  }
};

// Generate interactive HTML
function generateHTML(topicKey) {
  const topic = topics[topicKey];
  const nodesData = JSON.stringify(topic.nodes.map(n => ({
    id: n.id,
    title: n.title,
    description: n.description,
    level: n.level
  })));
  
  const quizData = JSON.stringify(topic.quiz);

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Concept Mapper: ${topic.title}</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            color: #fff;
            padding: 20px;
        }
        .header { text-align: center; margin-bottom: 30px; }
        .header h1 {
            font-size: 2.5em;
            background: linear-gradient(90deg, #00d4ff, #7b2cbf);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 10px;
        }
        .header p { color: #888; font-size: 1.1em; max-width: 600px; margin: 0 auto; }
        .controls {
            display: flex;
            justify-content: center;
            gap: 10px;
            margin-bottom: 30px;
            flex-wrap: wrap;
        }
        .btn {
            padding: 12px 24px;
            border: none;
            border-radius: 25px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s ease;
            font-weight: 600;
        }
        .btn-primary {
            background: linear-gradient(90deg, #00d4ff, #0099cc);
            color: white;
        }
        .btn-secondary {
            background: rgba(255,255,255,0.1);
            color: white;
            border: 1px solid rgba(255,255,255,0.2);
        }
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 20px rgba(0,212,255,0.3);
        }
        #concept-map {
            position: relative;
            min-height: 600px;
            background: rgba(255,255,255,0.02);
            border-radius: 20px;
            padding: 40px;
            overflow: auto;
        }
        .node {
            position: absolute;
            background: linear-gradient(135deg, rgba(0,212,255,0.1), rgba(123,44,191,0.1));
            border: 2px solid rgba(0,212,255,0.3);
            border-radius: 15px;
            padding: 15px 20px;
            min-width: 150px;
            max-width: 250px;
            cursor: pointer;
            transition: all 0.3s ease;
            backdrop-filter: blur(10px);
        }
        .node:hover {
            border-color: #00d4ff;
            box-shadow: 0 0 30px rgba(0,212,255,0.3);
            transform: scale(1.05);
        }
        .node.root {
            background: linear-gradient(135deg, rgba(0,212,255,0.2), rgba(123,44,191,0.2));
            border-color: #00d4ff;
            font-size: 1.2em;
            font-weight: bold;
        }
        .node-title { font-weight: 600; margin-bottom: 5px; color: #00d4ff; }
        .node-desc { font-size: 0.85em; color: #aaa; display: none; }
        .node.expanded .node-desc { display: block; }
        .quiz-modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            z-index: 1000;
            justify-content: center;
            align-items: center;
        }
        .quiz-content {
            background: linear-gradient(135deg, #1a1a2e, #16213e);
            padding: 30px;
            border-radius: 20px;
            max-width: 500px;
            width: 90%;
            border: 2px solid rgba(0,212,255,0.3);
        }
        .quiz-question {
            font-size: 1.2em;
            margin-bottom: 20px;
            color: #00d4ff;
        }
        .quiz-option {
            display: block;
            width: 100%;
            padding: 15px;
            margin: 10px 0;
            background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s;
            color: white;
            text-align: left;
        }
        .quiz-option:hover {
            background: rgba(0,212,255,0.1);
            border-color: #00d4ff;
        }
        .quiz-option.correct {
            background: rgba(0,255,100,0.2);
            border-color: #00ff64;
        }
        .quiz-option.wrong {
            background: rgba(255,0,0,0.2);
            border-color: #ff4444;
        }
        .explanation {
            margin-top: 20px;
            padding: 15px;
            background: rgba(0,212,255,0.1);
            border-radius: 10px;
            display: none;
        }
        .progress-bar {
            width: 100%;
            height: 6px;
            background: rgba(255,255,255,0.1);
            border-radius: 3px;
            margin-top: 20px;
            overflow: hidden;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #00d4ff, #7b2cbf);
            transition: width 0.5s ease;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Concept Mapper</h1>
        <p>${topic.description}</p>
    </div>
    
    <div class="controls">
        <button class="btn btn-primary" onclick="startLearning()">Start Learning</button>
        <button class="btn btn-secondary" onclick="toggleAll()">Expand All</button>
        <button class="btn btn-secondary" onclick="startQuiz()">Take Quiz</button>
    </div>
    
    <div id="concept-map"></div>
    
    <div class="progress-bar">
        <div class="progress-fill" id="progress" style="width: 0%"></div>
    </div>

    <div class="quiz-modal" id="quiz-modal">
        <div class="quiz-content">
            <div class="quiz-question" id="quiz-question"></div>
            <div id="quiz-options"></div>
            <div class="explanation" id="explanation"></div>
            <button class="btn btn-primary" onclick="closeQuiz()" style="margin-top:20px;width:100%">Close</button>
        </div>
    </div>

    <script>
        const nodes = ${nodesData};
        const quizData = ${quizData};
        let expandedNodes = new Set();

        function initMap() {
            const container = document.getElementById('concept-map');
            const levelHeight = 180;
            const nodesByLevel = {};
            
            nodes.forEach(node => {
                if (!nodesByLevel[node.level]) nodesByLevel[node.level] = [];
                nodesByLevel[node.level].push(node);
            });
            
            Object.keys(nodesByLevel).forEach(level => {
                const levelNodes = nodesByLevel[level];
                const totalWidth = container.offsetWidth - 100;
                const spacing = totalWidth / (levelNodes.length + 1);
                
                levelNodes.forEach((node, i) => {
                    const el = document.createElement('div');
                    el.className = 'node' + (node.id === 'root' ? ' root' : '');
                    el.id = 'node-' + node.id;
                    el.innerHTML = '<div class="node-title">' + node.title + '</div>' +
                        '<div class="node-desc">' + node.description + '</div>';
                    
                    el.style.left = (50 + spacing * (i + 1) - 75) + 'px';
                    el.style.top = (50 + level * levelHeight) + 'px';
                    
                    el.onclick = () => toggleNode(node.id);
                    container.appendChild(el);
                });
            });
        }

        function toggleNode(id) {
            const el = document.getElementById('node-' + id);
            el.classList.toggle('expanded');
            expandedNodes.has(id) ? expandedNodes.delete(id) : expandedNodes.add(id);
            updateProgress();
        }

        function toggleAll() {
            const allExpanded = expandedNodes.size === nodes.length;
            nodes.forEach(node => {
                const el = document.getElementById('node-' + node.id);
                if (allExpanded) {
                    el.classList.remove('expanded');
                    expandedNodes.delete(node.id);
                } else {
                    el.classList.add('expanded');
                    expandedNodes.add(node.id);
                }
            });
            updateProgress();
        }

        function updateProgress() {
            const percent = (expandedNodes.size / nodes.length) * 100;
            document.getElementById('progress').style.width = percent + '%';
        }

        function startLearning() {
            expandedNodes.clear();
            toggleAll();
            setTimeout(() => {
                alert('Click on any concept to see details! Take the quiz when ready!');
            }, 500);
        }

        function startQuiz() {
            const modal = document.getElementById('quiz-modal');
            const questionEl = document.getElementById('quiz-question');
            const optionsEl = document.getElementById('quiz-options');
            const explanationEl = document.getElementById('explanation');
            
            questionEl.textContent = quizData.question;
            optionsEl.innerHTML = '';
            explanationEl.style.display = 'none';
            
            quizData.options.forEach((opt, i) => {
                const btn = document.createElement('button');
                btn.className = 'quiz-option';
                btn.textContent = opt;
                btn.onclick = () => checkAnswer(i);
                optionsEl.appendChild(btn);
            });
            
            modal.style.display = 'flex';
        }

        function checkAnswer(selected) {
            const options = document.querySelectorAll('.quiz-option');
            
            options.forEach((opt, i) => {
                opt.disabled = true;
                if (i === quizData.correct) opt.classList.add('correct');
                else if (i === selected) opt.classList.add('wrong');
            });
            
            document.getElementById('explanation').textContent = quizData.explanation;
            document.getElementById('explanation').style.display = 'block';
        }

        function closeQuiz() {
            document.getElementById('quiz-modal').style.display = 'none';
        }

        document.getElementById('quiz-modal').onclick = function(e) {
            if (e.target === this) this.style.display = 'none';
        };

        window.onload = initMap;
    </script>
</body>
</html>`;
}

// HTTP Server
const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  
  // API Endpoints
  if (parsedUrl.pathname === '/api/topics' && req.method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({
      topics: Object.keys(topics).map(key => ({
        id: key,
        title: topics[key].title,
        nodeCount: topics[key].nodes.length
      }))
    }));
    return;
  }
  
  if (parsedUrl.pathname === '/api/topic' && req.method === 'GET') {
    const topicKey = parsedUrl.query.id || 'photosynthesis';
    const topic = topics[topicKey];
    
    if (!topic) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Topic not found' }));
      return;
    }
    
    res.writeHead(200);
    res.end(JSON.stringify({
      topic: topic.title,
      description: topic.description,
      nodes: topic.nodes.map(n => ({
        id: n.id,
        title: n.title,
        description: n.description,
        level: n.level
      })),
      hasQuiz: !!topic.quiz
    }));
    return;
  }
  
  if (parsedUrl.pathname === '/api/quiz' && req.method === 'GET') {
    const topicKey = parsedUrl.query.topic || 'photosynthesis';
    const topic = topics[topicKey];
    
    if (!topic || !topic.quiz) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Quiz not found' }));
      return;
    }
    
    res.writeHead(200);
    res.end(JSON.stringify(topic.quiz));
    return;
  }
  
  // Default - serve interactive viewer
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(generateHTML('photosynthesis'));
});

server.listen(PORT, () => {
  console.log('🧠 Concept Mapper Server running on port ' + PORT);
  console.log('');
  console.log('Available topics:');
  Object.keys(topics).forEach(key => {
    console.log('  - ' + key + ': ' + topics[key].title + ' (' + topics[key].nodes.length + ' concepts)');
  });
  console.log('');
  console.log('Endpoints:');
  console.log('  GET /api/topics           - List available topics');
  console.log('  GET /api/topic?id=xxx     - Get topic data');
  console.log('  GET /api/quiz?topic=xxx   - Get quiz for topic');
  console.log('');
  console.log('Demo: http://localhost:' + PORT);
});

module.exports = { ConceptNode, topics, generateHTML };
