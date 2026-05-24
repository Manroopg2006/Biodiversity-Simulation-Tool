import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import type { SpeciesNode, SpeciesDependency, DependencyWeb } from '@/types/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RotateCcw, Info } from 'lucide-react'

interface DependencyWebChartProps {
  web: DependencyWeb
}

const CATEGORY_COLORS: Record<SpeciesNode['category'], string> = {
  conifer: '#4a9d5f',
  deciduous: '#68c855',
  shrub: '#d4a574',
  groundcover: '#74c4d4',
  unknown: '#9a9a8a',
}

const LINK_COLORS: Record<SpeciesDependency['type'], string> = {
  pollinator: '#f0b429',
  nutrient: '#4a9d5f',
  shelter: '#74a8d4',
  competition: '#d45f5f',
  mycorrhizal: '#c47ad4',
}

interface D3Node extends d3.SimulationNodeDatum {
  id: string
  name: string
  quantity: number
  category: SpeciesNode['category']
  keystone: boolean
  removed: boolean
}

interface D3Link extends d3.SimulationLinkDatum<D3Node> {
  source: D3Node | string
  target: D3Node | string
  strength: number
  type: SpeciesDependency['type']
  collapsed: boolean
}

export default function DependencyWebChart({ web }: DependencyWebChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [removedNodes, setRemovedNodes] = useState<Set<string>>(new Set())
  const [tooltip, setTooltip] = useState<{ x: number; y: number; node: D3Node } | null>(null)

  const resetRemovals = () => setRemovedNodes(new Set())

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || web.nodes.length === 0) return

    const container = containerRef.current
    const W = container.clientWidth
    const H = container.clientHeight || 380

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    svg.attr('width', W).attr('height', H)

    // Defs for arrow markers
    const defs = svg.append('defs')
    Object.entries(LINK_COLORS).forEach(([type, color]) => {
      defs
        .append('marker')
        .attr('id', `arrow-${type}`)
        .attr('viewBox', '0 -4 8 8')
        .attr('refX', 20)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-4L8,0L0,4')
        .attr('fill', color)
        .attr('opacity', 0.7)
    })

    const nodes: D3Node[] = web.nodes.map((n) => ({
      ...n,
      removed: removedNodes.has(n.id),
    }))

    // Links – mark as collapsed if either endpoint is removed
    // Also collapse links whose source is a keystone that was removed
    const keystoneRemoved = nodes.filter((n) => n.keystone && n.removed).map((n) => n.id)
    const links: D3Link[] = web.links.map((l) => {
      const src = typeof l.source === 'string' ? l.source : (l.source as D3Node).id
      const tgt = typeof l.target === 'string' ? l.target : (l.target as D3Node).id
      const collapsed =
        removedNodes.has(src) ||
        removedNodes.has(tgt) ||
        keystoneRemoved.some((k) => k === src || k === tgt)
      return { ...l, source: src, target: tgt, collapsed }
    })

    // Force simulation
    const sim = d3
      .forceSimulation<D3Node>(nodes)
      .force(
        'link',
        d3
          .forceLink<D3Node, D3Link>(links)
          .id((d) => d.id)
          .distance(80)
          .strength((l) => l.strength * 0.5)
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('collision', d3.forceCollide(32))

    // Links
    const linkGroup = svg.append('g').attr('class', 'links')
    const linkEl = linkGroup
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', (d) => (d.collapsed ? '#444' : LINK_COLORS[d.type]))
      .attr('stroke-width', (d) => (d.collapsed ? 1 : Math.max(1, d.strength * 3)))
      .attr('stroke-opacity', (d) => (d.collapsed ? 0.15 : 0.6))
      .attr('stroke-dasharray', (d) => (d.collapsed ? '4 3' : null))
      .attr('marker-end', (d) => (d.collapsed ? null : `url(#arrow-${d.type})`))

    // Node groups
    const nodeGroup = svg.append('g').attr('class', 'nodes')
    const nodeEl = nodeGroup
      .selectAll<SVGGElement, D3Node>('g')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer')
      .attr('opacity', (d) => (d.removed ? 0.2 : 1))
      .call(
        d3
          .drag<SVGGElement, D3Node>()
          .on('start', (event, d) => {
            if (!event.active) sim.alphaTarget(0.3).restart()
            d.fx = d.x
            d.fy = d.y
          })
          .on('drag', (event, d) => {
            d.fx = event.x
            d.fy = event.y
          })
          .on('end', (event, d) => {
            if (!event.active) sim.alphaTarget(0)
            d.fx = null
            d.fy = null
          })
      )

    // Keystone pulse ring
    nodeEl
      .filter((d) => d.keystone && !d.removed)
      .append('circle')
      .attr('r', 18)
      .attr('fill', 'none')
      .attr('stroke', (d) => CATEGORY_COLORS[d.category])
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.4)

    // Node circle
    nodeEl
      .append('circle')
      .attr('r', (d) => (d.keystone ? 14 : 11))
      .attr('fill', (d) => CATEGORY_COLORS[d.category])
      .attr('stroke', (d) => (d.keystone ? '#fff' : 'none'))
      .attr('stroke-width', 2)

    // Node label
    nodeEl
      .append('text')
      .text((d) => d.name.split(' ').slice(0, 2).join(' '))
      .attr('text-anchor', 'middle')
      .attr('dy', '2.4em')
      .attr('font-size', '10px')
      .attr('fill', 'hsl(var(--foreground))')
      .attr('pointer-events', 'none')

    // Quantity label inside circle
    nodeEl
      .append('text')
      .text((d) => (d.quantity > 999 ? '999+' : String(d.quantity)))
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('font-size', '9px')
      .attr('font-weight', '600')
      .attr('fill', '#fff')
      .attr('pointer-events', 'none')

    // Click to remove
    nodeEl.on('click', (_event, d) => {
      setRemovedNodes((prev) => {
        const next = new Set(prev)
        if (next.has(d.id)) {
          next.delete(d.id)
        } else {
          next.add(d.id)
        }
        return next
      })
    })

    // Hover tooltip
    nodeEl
      .on('mouseenter', (event, d) => {
        const rect = containerRef.current!.getBoundingClientRect()
        setTooltip({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
          node: d,
        })
      })
      .on('mouseleave', () => {
        setTooltip(null)
      })

    // Tick
    sim.on('tick', () => {
      linkEl
        .attr('x1', (d) => (d.source as D3Node).x ?? 0)
        .attr('y1', (d) => (d.source as D3Node).y ?? 0)
        .attr('x2', (d) => (d.target as D3Node).x ?? 0)
        .attr('y2', (d) => (d.target as D3Node).y ?? 0)

      nodeEl.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

    return () => {
      sim.stop()
    }
  }, [web, removedNodes])

  const removedCount = removedNodes.size

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Controls bar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
            <span key={cat} className="flex items-center gap-1 text-xs text-muted-foreground">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                style={{ background: color }}
              />
              {cat}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {removedCount > 0 && (
            <Badge variant="destructive" className="text-xs">
              {removedCount} removed
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={resetRemovals}
            disabled={removedCount === 0}
            className="h-7 text-xs"
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            Reset
          </Button>
        </div>
      </div>

      {/* Chart */}
      <div ref={containerRef} className="relative flex-1 min-h-0 rounded-md overflow-hidden border border-border bg-background/50">
        {web.nodes.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
            No species data available
          </div>
        ) : (
          <svg ref={svgRef} className="w-full h-full" />
        )}

        {/* Tooltip */}
        {tooltip && (
          <div
            className="absolute z-10 pointer-events-none bg-popover border border-border rounded-md px-3 py-2 text-xs shadow-lg"
            style={{ left: tooltip.x + 12, top: tooltip.y - 10 }}
          >
            <p className="font-semibold text-foreground">{tooltip.node.name}</p>
            <p className="text-muted-foreground capitalize">{tooltip.node.category}</p>
            <p className="text-muted-foreground">{tooltip.node.quantity} trees</p>
            {tooltip.node.keystone && (
              <p className="text-primary font-medium mt-1">⭐ Keystone species</p>
            )}
            <p className="text-muted-foreground mt-1 italic">Click to remove</p>
          </div>
        )}
      </div>

      {/* Legend row */}
      <div className="flex items-start gap-2 flex-wrap">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Info className="w-3 h-3" />
          Click a node to remove it and see cascading effects
        </span>
      </div>

      {/* Link type legend */}
      <div className="flex flex-wrap gap-3">
        {Object.entries(LINK_COLORS).map(([type, color]) => (
          <span key={type} className="flex items-center gap-1 text-xs text-muted-foreground">
            <span
              className="inline-block w-5 h-0.5 rounded shrink-0"
              style={{ background: color }}
            />
            {type}
          </span>
        ))}
      </div>
    </div>
  )
}
