(() => {
  const status = document.getElementById('edit-status');
  const addEvent = document.getElementById('add-event');
  const timeline = document.getElementById('events');
  const milestones = document.getElementById('milestones');
  const editor = document.getElementById('editor');
  const form = document.getElementById('event-form');
  const formStatus = document.getElementById('form-status');
  const storageKey = 'range-s-milestones-edits-v1';
  const help = '修改仅保存在当前浏览器和设备，其他浏览器及访客看不到；清除浏览器数据可能导致修改丢失。';
  const fields = ['group', 'type', 'date', 'note', 'title', 'description', 'tag', 'milestone', 'milestoneName', 'milestoneDate'];
  const tags = { project: '项目节点', work: '拟定工作', risk: '风险待确认' };
  let baseline;
  let edits = new Map();
  let current = new Map();
  let editingId = null;
  let editingOriginal = null;
  let available = false;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function validEvent(event) {
    return event && typeof event === 'object'
      && fields.every(field => field === 'milestone' ? typeof event[field] === 'boolean' : typeof event[field] === 'string')
      && ['project', 'work', 'risk'].includes(event.type)
      && event.group.trim() && event.date.trim() && event.title.trim() && event.description.trim() && event.tag.trim()
      && (!event.milestone || (event.milestoneName.trim() && event.milestoneDate.trim()));
  }

  function render() {
    const records = new Map();
    baseline.forEach((group, groupIndex) => group.events.forEach((event, eventIndex) => {
      records.set(`base-${groupIndex}-${eventIndex}`, {
        group: group.label, type: event.type, date: event.date, note: event.note || '',
        title: event.title, description: event.description, tag: event.tag,
        milestone: !!event.milestone, milestoneName: event.milestoneName || '', milestoneDate: event.milestoneDate || ''
      });
    }));
    edits.forEach((event, id) => records.set(id, event));
    current = records;
    const groups = new Map(baseline.map(group => [group.label, []]));
    records.forEach((event, id) => {
      if (!groups.has(event.group)) groups.set(event.group, []);
      groups.get(event.group).push({ id, event });
    });

    timeline.replaceChildren();
    milestones.replaceChildren();
    const options = document.getElementById('group-options');
    options.replaceChildren();
    groups.forEach((events, label) => {
      if (!events.length) return;
      const option = element('option');
      option.value = label;
      options.append(option);
      timeline.append(element('div', 'month-label', label));
      events.forEach(({ id, event }) => {
        if (event.milestone) {
          const item = element('div', 'milestone');
          item.append(element('i', 'dot'), element('strong', '', event.milestoneName), element('small', '', event.milestoneDate));
          milestones.append(item);
        }
        const article = element('article', `event ${event.type}`);
        const date = element('div', 'date', event.date);
        date.append(element('small', '', event.note));
        const card = element('div', 'card');
        const body = element('div');
        body.append(element('h3', '', event.title), element('p', '', event.description));
        const side = element('div', 'card-side');
        side.append(element('span', 'tag', event.tag));
        if (available) {
          const button = element('button', 'event-edit', '编辑');
          button.type = 'button';
          button.setAttribute('aria-label', `编辑 ${event.title}`);
          button.addEventListener('click', () => openEditor(id));
          side.append(button);
        }
        card.append(body, side);
        article.append(date, card);
        timeline.append(article);
      });
    });
    document.dispatchEvent(new Event('events-rendered'));
  }

  function openEditor(id) {
    if (!available) return;
    editingId = id;
    editingOriginal = id ? JSON.stringify(current.get(id)) : null;
    form.reset();
    formStatus.textContent = '';
    document.getElementById('editor-title').textContent = id ? '编辑事件' : '新增事件';
    const event = id ? current.get(id) : { type: 'work', tag: tags.work };
    fields.forEach(field => {
      if (field === 'milestone') form.elements[field].checked = !!event[field];
      else form.elements[field].value = event[field] || '';
    });
    editor.showModal();
  }

  function showError(prefix, error) {
    console.error(prefix, error);
    return `${prefix}：${error.message || error.code || '未知错误'}`;
  }

  function readEdits() {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return new Map();
    const value = JSON.parse(raw);
    if (!Array.isArray(value) || value.some(entry => !Array.isArray(entry) || entry.length !== 2 ||
        typeof entry[0] !== 'string' || !validEvent(entry[1]))) throw new Error('本地数据格式无效');
    return new Map(value);
  }

  try {
    baseline = JSON.parse(document.getElementById('baseline-data').textContent);
    if (!Array.isArray(baseline)) throw new Error('原始时间线格式无效');
    edits = readEdits();
    available = true;
    addEvent.hidden = false;
    render();
  } catch (error) {
    status.textContent = showError('无法读取本地数据，暂不能编辑', error);
    return;
  }

  addEvent.addEventListener('click', () => openEditor(null));
  document.getElementById('cancel-edit').addEventListener('click', () => editor.close());
  form.elements.type.addEventListener('change', () => {
    form.elements.tag.value = tags[form.elements.type.value];
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = {};
    fields.forEach(field => {
      data[field] = field === 'milestone' ? form.elements[field].checked : form.elements[field].value.trim();
    });
    if (!validEvent(data)) {
      formStatus.textContent = '请填写所有必填字段；选择顶部里程碑时还需填写名称和日期。';
      return;
    }
    try {
      const latest = readEdits();
      if (editingId && JSON.stringify(latest.get(editingId) || current.get(editingId)) !== editingOriginal) {
        formStatus.textContent = '该事件已在其他标签页更改，请取消后重新编辑。';
        return;
      }
      let id = editingId;
      if (!id) {
        do {
          id = `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        } while (latest.has(id));
      }
      latest.set(id, data);
      localStorage.setItem(storageKey, JSON.stringify([...latest]));
      edits = latest;
      render();
      status.textContent = `已保存。${help}`;
      editor.close();
    } catch (error) {
      formStatus.textContent = showError('保存到浏览器失败，修改尚未保存', error);
    }
  });
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    try {
      edits = readEdits();
      render();
    } catch (error) {
      status.textContent = showError('无法读取其他标签页的本地修改', error);
    }
  });
})();
