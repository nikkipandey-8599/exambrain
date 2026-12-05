import { Component } from 'react'

export default class AppErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { console.error('[ExamBrain] Screen rendering failed') }
  render() {
    if (!this.state.failed) return this.props.children
    return <section className="card" role="alert" style={{maxWidth:480,margin:'2rem auto',padding:'1.5rem'}}>
      <h2>Something went wrong</h2>
      <p style={{margin:'1rem 0'}}>This screen could not load. Try again, or reload the app. Saved study sessions are not cleared.</p>
      <button className="btn-primary" onClick={()=>this.setState({failed:false})}>Try again</button>
      <button className="btn-secondary" style={{width:'100%',marginTop:8}} onClick={()=>window.location.reload()}>Reload ExamBrain</button>
    </section>
  }
}
