// src/components/GraphViewer.jsx
import React, { useEffect, useRef, useState } from 'react';

const GraphViewer = ({ searchResults, selectedCompany, onNodeClick }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const nodesRef = useRef([]);
  const linksRef = useRef([]);
  const animationRef = useRef(null);
  const [hoveredNode, setHoveredNode] = useState(null);

  // Build graph data from search results
  const buildGraphData = () => {
    console.log('🔨 Building graph data from searchResults:', searchResults);
    
    if (!searchResults || !searchResults.results || searchResults.results.length === 0) {
      console.log('⚠️ No search results to build graph');
      return { nodes: [], links: [] };
    }

    const companies = searchResults.results.slice(0, 20);
    console.log(`📊 Building graph for ${companies.length} companies`);
    
    const nodes = [];
    const links = [];
    const nodeIds = new Set();

    // Add center node for the search query
    const centerNode = {
      id: 'search_center',
      group: 'search',
      val: 25,
      label: `Search: ${searchResults.query || 'Results'}`,
      isCenter: true
    };
    nodes.push(centerNode);
    nodeIds.add(centerNode.id);

    // Add company, industry, and location nodes
    companies.forEach((company, idx) => {
      console.log(`📌 Processing company ${idx + 1}: ${company.name}`);
      const companyId = company.name.replace(/[^a-zA-Z0-9]/g, '_');
      
      // Add company node
      if (!nodeIds.has(companyId)) {
        nodes.push({
          id: companyId,
          group: 'company',
          val: 12,
          label: company.name.length > 20 ? company.name.substring(0, 18) + '...' : company.name,
          originalData: company
        });
        nodeIds.add(companyId);
        console.log(`  ✅ Added company node: ${company.name}`);
      }

      // Link company to center
      links.push({
        source: companyId,
        target: 'search_center',
        value: 1
      });

      // Add main industry node from market
      if (company.market && company.market !== 'N/A' && company.market !== 'Unknown') {
        const marketClean = company.market.trim();
        const industryId = `industry_${marketClean.replace(/[^a-zA-Z0-9]/g, '_')}`;
        
        if (!nodeIds.has(industryId)) {
          nodes.push({
            id: industryId,
            group: 'industry',
            val: 12,
            label: marketClean.length > 20 ? marketClean.substring(0, 18) + '...' : marketClean
          });
          nodeIds.add(industryId);
          console.log(`  ✅ Added industry node: ${marketClean}`);
        }
        
        links.push({
          source: companyId,
          target: industryId,
          value: 1.0
        });
      }

      // Add category nodes from category_list
      if (company.category_list && company.category_list !== 'N/A' && company.category_list !== '') {
        const categories = company.category_list.split('|').map(c => c.trim()).filter(c => c && c !== '');
        
        categories.forEach(category => {
          if (category.toLowerCase() === company.market?.toLowerCase()) return;
          
          const categoryId = `category_${category.replace(/[^a-zA-Z0-9]/g, '_')}`;
          
          if (!nodeIds.has(categoryId)) {
            nodes.push({
              id: categoryId,
              group: 'category',
              val: 8,
              label: category.length > 20 ? category.substring(0, 18) + '...' : category
            });
            nodeIds.add(categoryId);
            console.log(`  ✅ Added category node: ${category}`);
          }
          
          links.push({
            source: companyId,
            target: categoryId,
            value: 0.7
          });
        });
      }

      // Add location node
      if (company.city && company.city !== 'N/A' && company.city !== 'Unknown') {
        const locationId = `location_${company.city.replace(/[^a-zA-Z0-9]/g, '_')}`;
        
        if (!nodeIds.has(locationId)) {
          nodes.push({
            id: locationId,
            group: 'location',
            val: 8,
            label: company.city.length > 20 ? company.city.substring(0, 18) + '...' : company.city
          });
          nodeIds.add(locationId);
          console.log(`  ✅ Added location node: ${company.city}`);
        }
        
        links.push({
          source: companyId,
          target: locationId,
          value: 0.6
        });
      }
    });

    console.log(`📊 Graph built: ${nodes.length} nodes, ${links.length} links`);
    return { nodes, links };
  };

  useEffect(() => {
    console.log('🔄 GraphViewer useEffect triggered with searchResults:', searchResults);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const container = containerRef.current;
    
    if (!canvas || !container) {
      console.log('❌ Canvas or container not found');
      return;
    }

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      console.log(`📐 Canvas resized to: ${canvas.width} x ${canvas.height}`);
    };
    resize();
    window.addEventListener('resize', resize);

    const graphData = buildGraphData();
    console.log('📊 Graph data built:', graphData.nodes.length, 'nodes,', graphData.links.length, 'links');
    
    if (graphData.nodes.length === 0) {
      console.log('⚠️ No nodes to display');
      const drawEmpty = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No data to display. Try searching for companies!', canvas.width / 2, canvas.height / 2);
      };
      drawEmpty();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) * 0.35;
    console.log(`🎯 Center: (${centerX}, ${centerY}), Radius: ${radius}`);
    
    nodesRef.current = graphData.nodes.map((node, idx) => {
      let x, y;
      if (node.isCenter) {
        x = centerX;
        y = centerY;
      } else {
        const angle = (idx / (graphData.nodes.length - 1)) * Math.PI * 2;
        x = centerX + Math.cos(angle) * radius;
        y = centerY + Math.sin(angle) * radius;
      }
      return {
        ...node,
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        vx: 0,
        vy: 0
      };
    });

    linksRef.current = graphData.links;

    const simulate = () => {
      // Attraction to center
      nodesRef.current.forEach(node => {
        if (!node.isCenter) {
          const dx = centerX - node.x;
          const dy = centerY - node.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 0.02;
          node.vx += dx / dist * force;
          node.vy += dy / dist * force;
        }
      });

      // Repulsion between nodes
      for (let i = 0; i < nodesRef.current.length; i++) {
        for (let j = i + 1; j < nodesRef.current.length; j++) {
          const a = nodesRef.current[i];
          const b = nodesRef.current[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 200 / (dist * dist);
          
          if (dist < 150) {
            a.vx += dx / dist * force;
            a.vy += dy / dist * force;
            b.vx -= dx / dist * force;
            b.vy -= dy / dist * force;
          }
        }
      }

      nodesRef.current.forEach(node => {
        node.x += node.vx * 0.1;
        node.y += node.vy * 0.1;
        node.vx *= 0.95;
        node.vy *= 0.95;
        node.x = Math.max(50, Math.min(canvas.width - 50, node.x));
        node.y = Math.max(50, Math.min(canvas.height - 50, node.y));
      });

      draw();
      animationRef.current = requestAnimationFrame(simulate);
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw links
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      linksRef.current.forEach(link => {
        const source = nodesRef.current.find(n => n.id === link.source);
        const target = nodesRef.current.find(n => n.id === link.target);
        if (source && target) {
          ctx.beginPath();
          ctx.moveTo(source.x, source.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();
        }
      });

      // Draw nodes
      nodesRef.current.forEach(node => {
        // Colors based on group
        if (node.group === 'search') {
          ctx.fillStyle = '#8b5cf6'; // purple for search center
        } else if (node.group === 'company') {
          ctx.fillStyle = selectedCompany && node.originalData?.name === selectedCompany.name ? '#ef4444' : '#3b82f6';
        } else if (node.group === 'industry') {
          ctx.fillStyle = '#10b981'; // green for main industries
        } else if (node.group === 'category') {
          ctx.fillStyle = '#06b6d4'; // cyan for categories
        } else {
          ctx.fillStyle = '#f59e0b'; // orange for locations
        }

        ctx.shadowBlur = selectedCompany && node.originalData?.name === selectedCompany.name ? 10 : 0;
        ctx.shadowColor = '#ef4444';

        const radius = node.isCenter ? 30 : Math.sqrt(node.val) * 3;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = node.isCenter ? 'bold 12px sans-serif' : '10px sans-serif';
        ctx.shadowBlur = 0;
        
        let label = node.label || '';
        if (label.length > 20) {
          label = label.substring(0, 17) + '...';
        }
        ctx.fillText(label, node.x + radius + 5, node.y + 5);
      });
    };

    simulate();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [searchResults, selectedCompany]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedNode = nodesRef.current.find(node => {
      const radius = node.isCenter ? 30 : Math.sqrt(node.val) * 3;
      const dx = node.x - x;
      const dy = node.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance < radius + 5;
    });

    if (clickedNode && clickedNode.originalData && onNodeClick) {
      onNodeClick(clickedNode.originalData);
    }
  };

  const handleCanvasMouseMove = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const hovered = nodesRef.current.find(node => {
      const radius = node.isCenter ? 30 : Math.sqrt(node.val) * 3;
      const dx = node.x - x;
      const dy = node.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance < radius + 5;
    });

    if (hovered && hovered !== hoveredNode) {
      setHoveredNode(hovered);
      canvas.style.cursor = 'pointer';
    } else if (!hovered && hoveredNode) {
      setHoveredNode(null);
      canvas.style.cursor = 'default';
    }
  };

  return (
    <div ref={containerRef} className="w-full h-full relative" style={{ minHeight: '400px' }}>
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
        className="w-full h-full cursor-pointer bg-white rounded-lg shadow-lg"
        style={{ display: 'block' }}
      />
      <div className="absolute bottom-2 left-2 text-xs text-gray-500 bg-white/90 px-3 py-1.5 rounded-full shadow">
        🔵 Companies | 🟢 Industries | 🔷 Categories | 🟠 Locations | 🟣 Search
      </div>
      {hoveredNode && hoveredNode.originalData && (
        <div className="absolute top-2 right-2 text-xs bg-gray-900 text-white px-3 py-1.5 rounded-full shadow-lg">
          {hoveredNode.originalData.name}
        </div>
      )}
    </div>
  );
};

export default GraphViewer;