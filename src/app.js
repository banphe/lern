import { dv, sBody } from './core/dom.js'
import { Grip } from './core/Grip.js'
import { Player } from './player/Player.js'
import { Rail } from './shell/Rail.js'
import { PracticeTab } from './features/practice/PracticeTab.js'
import { FragmenterTab } from './features/fragmenter/FragmenterTab.js'

document.documentElement.setAttribute('data-theme', 'light')

const sBodyEl    = 'flex flex-col h-screen bg-base-100'
const sGripBase  = 'w-2 flex items-center justify-center shrink-0'
const sGripBg    = 'bg-base-300'
const sGripHover = 'bg-base-content/40'
const sDivB      = 'flex-1 flex flex-col overflow-hidden'
const sWrapper   = 'flex flex-1 overflow-hidden'

const grip    = new Grip(sGripBase, sGripBg, sGripHover, 750, 'left', 'panelWidth')
const divB    = dv(sDivB)
const wrapper = dv(sWrapper)

sBody(sBodyEl)

const player = new Player()
divB.append(player.el)

const practiceTab   = new PracticeTab(player)
const fragmenterTab = new FragmenterTab(player)
const rail          = new Rail([practiceTab, fragmenterTab])

wrapper.append(rail.rail, rail.panel, grip.el, divB)
document.body.append(wrapper)

grip.applySaved()
rail.start()
