/* Mermaid chizmalari: faqat maqolada ```mermaid bo'lsa yuklanadi. Ranglar sayt palitrasida. */
import mermaid from './vendor/mermaid-11.17.2/mermaid.esm.min.mjs'; // saytning o'zida (tashqi CDN'siz)
mermaid.initialize({
  startOnLoad: false, securityLevel: 'strict', theme: 'base',
  themeVariables: {
    fontFamily: 'Mulish, system-ui, sans-serif', fontSize: '16px',
    primaryColor: '#d3e8e5', primaryBorderColor: '#2c1c0e', primaryTextColor: '#211f1a',
    secondaryColor: '#ffd9c2', tertiaryColor: '#eef2dc', lineColor: '#5f5a50',
    clusterBkg: '#f6f4ee', clusterBorder: '#e4dfd3', edgeLabelBackground: '#fbfaf6'
  }
});
await mermaid.run({querySelector: 'pre.mermaid'});
