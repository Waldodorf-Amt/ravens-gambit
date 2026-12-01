'use client';
import {useEffect,useState} from 'react';
import styles from './opening.module.css';
export default function Opening(){
 const [visible,setVisible]=useState(true);
 useEffect(()=>{const t=window.setTimeout(()=>setVisible(false),2800);return ()=>window.clearTimeout(t);},[]);
 if(!visible)return null;
 return <div className={styles.splash} role="presentation" onAnimationEnd={e=>{if(e.target===e.currentTarget)setVisible(false);}}>
 <div className={styles.art}>
 {/* Static assets use the GitHub Pages base path. */}
 <img className={styles.ravens} src="/ravens-gambit/branding/ravens.webp" alt="Huginn and Muninn, thought and memory"/>
 <img className={styles.title} src="/ravens-gambit/branding/title.webp" alt="The Ravens' Gambit: The Art of Designing Amtgard Battlegames, Waldodorf (Silas Barrett)"/>
 </div><button className={styles.skip} onClick={()=>setVisible(false)}>Skip introduction</button></div>;
}
