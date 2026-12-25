title: Why Rendering a Triangle is Complicated
by: Liam Hinzman
own: 1
frames: tri,room
---
<p>Last week, my dad was asking me why I was proud of this triangle on my laptop.</p>
<figure><img src="media/art/tri.webp" alt=""></figure>
<p>I told him that rendering a triangle is complicated: it took me 3 days, and 1000+ lines of code to create the above image. This just made him more confused.</p>
<p>So I wrote this article explaining what the Vulkan graphics API is, how it works, and everything that goes into rendering a triangle with your GPU.</p>
<h2>What Vulkan Is</h2>
<p>Vulkan is a graphics API that is designed to provide an accurate abstraction of how modern graphics processing units (GPUs) work. Unlike OpenGL, Vulkan is very verbose. Every detail related to the graphics API needs to be set up from scratch. The upsides to this are that you only use what you choose to, and you can better understand what's going on in your application and in doing so achieve much higher performance.</p>
<p>This article is intended to be a concise overview of the fundamentals of Vulkan. It was written for somebody who knew Vulkan but has forgotten many of the details (i.e. future me). Most of the information here comes from the <a href="https://www.khronos.org/registry/vulkan/specs/1.2/html/vkspec.html" target="_blank" rel="noopener">Vulkan 1.2 Spec</a>.</p>
<p>Note: This article uses the <a href="https://github.com/KhronosGroup/Vulkan-Hpp/" target="_blank" rel="noopener">C++ bindings</a> for Vulkan</p>
<h2>Vulkan in a Nutshell</h2>
<p><em>From a bird's eye view, here's how a Vulkan application works:</em></p>
<p>Vulkan can access <strong>devices</strong>, which let you control one or more <strong>queues</strong>. Queues are how you send a list of commands to the GPU, and they can be members of one or more <strong>queue families</strong>, each of which can do different things (e.g. draw the vertices of a 3D model).</p>
<p><strong>Command buffers</strong> are how you submit commands to a queue. Device commands are 'recorded' to a command buffer through Vulkan API calls, and can then be submitted once or many times (e.g. once every frame) to a queue to be executed.</p>
<p>That's the TL;DR - now it's time to dive into the details!</p>
<h2>Genesis</h2>
<p><strong><em>Instances and Devices</em></strong></p>
<p><em>In the beginning there was the Vulkan API. And the API was made flesh through <code>vk::Instance</code>, and from it sprung all per-application state.</em></p>
<p>You initialize Vulkan by creating an instance, which contains application state - information like what version of the Vulkan API you're using, your application's name, and which extensions and layers you want to enable. Extensions and layers provide behavior that isn't included by default in Vulkan, like extended error checking and call logging.</p>
<p>With an instance you can examine the <strong>physical devices</strong> (usually GPUs) that are available. A machine might have multiple physical devices, and each of their properties (such as being a dedicated graphics card) can be inspected.</p>
<p>A common pattern for physical device selection is to:</p>
<ul> <li>List all of the physical devices</li> <li>Score each physical device on desired properties</li> <li>Give physical devices without required properties a score of 0</li> <li>Pick the physical device with the highest score</li> </ul>
<details> <summary>Example code for physical device selection (Tip: Read the comments so you don't get overwhelmed by code)</summary>
<pre><code>void pickPhysicalDevice() {
  // Get list of all physical devices that can be found by Vulkan
  auto physicalDevices = instance.enumeratePhysicalDevices();

  if (physicalDevices.size() == 0) {
    throw std::runtime_error(&quot;No GPUs with Vulkan support found!&quot;);
  }

  // Create list of physical devices sorted by rateDeviceSuitability
  std::multimap&lt;int, vk::PhysicalDevice&gt; candidates;

  for (const auto&amp; physicalDevice : physicalDevices) {
    int score = rateDeviceSuitability(physicalDevice);
    candidates.insert(std::make_pair(score, physicalDevice));
  }

  // Check if best candidate meets required properties (score &gt; 0)
  if (candidates.rbegin()-&gt;first &gt; 0) {
    physicalDevice = candidates.rbegin()-&gt;second;
  } else {
    throw std::runtime_error(&quot;failed to find a suitable GPU!&quot;);
  }
}

int rateDeviceSuitability(vk::PhysicalDevice physicalDevice) {
  // Get all features / properties of a given physical device
  vk::PhysicalDeviceFeatures deviceFeatures
    = physicalDevice.getFeatures();

  vk::PhysicalDeviceProperties deviceProperties
    = physicalDevice.getProperties();

  int score = 0;

  if (   deviceProperties.deviceType
      == vk::PhysicalDeviceType::eDiscreteGpu)
  {
    score += 1000;  // Prefer dedicated GPUs
  }

  if (!deviceFeatures.geometryShader) {
    return 0;       // Require geometry shaders
  }

  return score;
}</code></pre> </details>
<p>With a physical device you can create a <strong>logical device</strong>.</p>
<p>A logical device is basically a physical device (which represents a GPU) that is initialized and ready for work. They're what you use to create resources and <strong>queues</strong>.</p>
<h2>Making Stuff Happen</h2>
<p><strong><em>Queues, Command Buffers, and Render Passes</em></strong></p>
<p>A queue is a list of commands that the GPU executes.</p>
<p>Each queue can only have certain types of commands (some can have multiple types, others just one), and this is specified when a queue is created.</p>
<p>The four types of queue operations are:</p>
<ul> <li><strong>Graphics</strong> ---&gt; Drawing the vertices of a model</li> <li><strong>Compute</strong> ---&gt; Ray tracing, cloth simulation</li> <li><strong>Transfer</strong> ---&gt; Loading textures and buffers</li> <li><strong>Sparse</strong> ---&gt; Loading part of a 'mega-texture'</li> </ul>
<p>A physical device will give you access to several queues of different <strong>queue families</strong>, and when you create a queue it will be an index to a queue of a matching queue family on the device. Queue families are queues that have the same properties as one another (e.g. perform both graphics and compute operations).</p>
<p>Commands are submitted to queues by first recording a series of commands into a command buffer and then submitting the entire command buffer to a queue with <code>vk::Queue::submit()</code>.</p>
<p>Note: Command buffers are usually re-recorded every frame (and not reused) to account for the change in workload in an application (e.g. drawing a new 3D model after an event).</p>
<p>Also, you can submit multiple command buffers to a single queue. This is useful because it <em>can</em> allow you to ensure that one set of commands from a command buffer completes execution before another command buffer in the queue starts (more on this later), and it allows you to take advantage of multi-core CPUs by recording each of the command buffers in parallel on multiple threads.</p>
<p>Finally, commands recorded in command buffers can perform:</p>
<ul> <li><strong>Actions</strong> ---&gt; draw, dispatch, clear, copy, query operations etc</li> <li><strong>State setting</strong> ---&gt; bind pipelines / buffers, push constants etc</li> <li><strong>Synchronization</strong> ---&gt; set / wait events, pipeline barriers etc</li> </ul>
<p>Some commands perform just one of these tasks, while others do several. A <strong>render pass</strong> is needed to execute certain commands, including drawing.</p>
<h3>Render Passes</h3>
<p>A render pass consists of one or more <strong>subpasses</strong>, along with several <strong>framebuffers</strong>. Framebuffers represent a series of memory attachments (e.g. color, depth etc) that each subpass can read from and write to.</p>
<p>A command in a subpass might write to a color buffer, which will allow for later subpasses / render passes to read from it. This allows for techniques like deferred rendering.</p>
<figure><img src="media/art/gbuf.webp" alt="Color attachments after initial render pass in deferred rendering (LearnOpenGL)"><figcaption>Color attachments after initial render pass in deferred rendering (LearnOpenGL)</figcaption></figure>
<p>Deferred rendering is a story for another day, but the gist of it is that you can store most of the geometry information in an initial render pass, and <em>defer</em> expensive rendering operations like lighting for later.</p>
<details> <summary>Example code for recording to a command buffer and render pass</summary>
<pre><code>// Create a command buffer
vk::CommandBuffer cmd;

// Start recording to the command buffer and render pass
cmd.begin(vk::CommandBufferBeginInfo());
cmd.beginRenderPass(vk::RenderPassBeginInfo());

// Bind a graphics pipeline (covered later)
cmd.bindPipeline(vk::PipelineBindPoint::eGraphics, graphicsPipeline);

// Bind vertex buffers containing info needed to draw vertices
cmd.bindVertexBuffers(0, 1, vertexBuffers, offsets);

// Draw the buffer currently bound to this command buffer
cmd.draw(vertices.size(), 1, 0, 0);

// Stop recording to the render pass and command buffer
cmd.endRenderPass();
cmd.end();</code></pre> </details>
<p>Last thing! Some commands that perform actions (e.g. draw vertices) do so based on the current state (e.g. the currently bound array of vertices) set by commands since the start of the command buffer. This means that in the above code example, <code>cmd.draw()</code> will operate on the current state set by <code>cmd.bindVertex()</code> in the previous line. This "synchronization guarantee", that one command will finish executing before the next one starts, is usually not true.</p>
<h2>Synchronization</h2>
<p>GPUs are optimized for operation throughput, and because of this (with a few exceptions) <strong><em>commands are not executed in the order they were recorded in.</em></strong> The first command that performs an action in a command buffer isn't guaranteed to finish executing before the last action command in that buffer. The first command buffer submitted to a queue won't necessarily finish any commands before a later command buffer starts. The same thing applies to command buffers submitted on different queues and multiple subpasses.</p>
<p>At places the Vulkan spec is confusing on this topic, but the TL;DR is that this is true unless a <strong>synchronization object</strong> is used (or with state setting commands within a single command buffer).</p>
<p>There are a few different types of synchronization objects:</p>
<ul> <li><strong>Fences</strong> (GPU to CPU sync) ---&gt; EX: ensure there are only two rendered frames at a time in the swap chain (i.e. double buffering)</li> <li><strong>Semaphores</strong> (GPU to GPU sync across queues) ---&gt; EX: wait for frame to finish rendering before presenting it</li> <li><strong>Barriers</strong> (Sync within a command buffer / pipeline) --&gt; EX: start compute shader execution as soon as the vertex shader is finished</li> <li><strong>Subpass Dependencies</strong> (Sync between subpasses) --&gt; EX: wait for the normal and albedo attachments to complete before starting the lighting rendering subpass.</li> </ul>
<p>Synchronization is closely tied to the <strong>graphics pipeline.</strong></p>
<h2>The Graphics Pipeline</h2>
<p>The graphics pipeline is what takes the meshes and textures of 3D models (along with other information) and turns them into pixels on your 2D screen. Each stage of the graphics pipeline operates on the output of the previous stage.</p>
<p>There are two types of stages in the graphics pipeline: fixed-functions and shaders.</p>
<p><strong>Fixed-functions</strong> complete operations that can be tweaked with parameters, but the way they work is predefined. Anything in the graphics pipeline that isn't a shader is a fixed function.</p>
<p><strong>Shaders</strong> are user-created programs that execute in the graphics pipeline. They can read from input variables (e.g. position of vertex / fragment / light) and run on GPUs, which are great at parallel computing tasks such as applying the same lighting rule for every one of the 2 million pixels on your screen or rotating a 3D model with thousands of vertices.</p>
<p>A simplified overview of the graphics pipeline consists of 7 stages:</p>
<ol type="1"> <li><strong>Input Assembler:</strong> Collects the raw vertex data from specified buffers. Optionally, an index buffer can be used to repeat certain elements without duplicating vertex data.</li> <li><strong>Vertex Shader:</strong> Runs on every vertex and passes per-vertex data down the graphics pipeline. Usually applies transformations to vertices, and converts from model space to screen space.</li> <li><strong>Tessellation:</strong> Optional. Runs on arrays of vertices ("patches") and subdivides them into smaller primitives.</li> <li><strong>Geometry Shader:</strong> Optional. Runs on every primitive (triangle, line, point) and can discard or output more primitives. This stage is often not used because its performance isn't great on most graphics cards.</li> <li><strong>Rasterization:</strong> Discretizes the primitives into fragments (the data necessary to generate a pixel). Fragments that fall outside the screen and fragments that are behind other primitives are discarded.</li> <li><strong>Fragment Shader:</strong> Runs on every fragment and determines its color, depth value, and which framebuffer the fragment is written to. Often uses interpolated data from the vertex shader such as surface normals to apply lighting.</li> <li><strong>Color Blending:</strong> Applies operations to mix different fragments that map to the same pixel in the framebuffer. Fragments can overwrite each other, or be mixed based on transparency.</li> </ol>
<h3>Shader Modules</h3>
<p>Unlike OpenGL, shader code in Vulkan has to be in a bytecode format called SPIR-V, as opposed to human-readable syntax like GLSL.</p>
<p>The advantage of using a bytecode format is that the compilers to turn shader code into native GPU code are significantly less complex. This leads to SPIR-V shader code being more reliable across GPU vendors.</p>
<p>However, shaders are still commonly written in GLSL, and later compiled to SPIR-V using a tool called <code>glslc</code> (included in the Vulkan SDK). SPIR-V can be passed to the graphics pipeline by reading the bytecode, and then wrapping it in a <code>vk::ShaderModule</code> object, which specifies the entry point function in the shader, and assigning it to a specific stage of the graphics.</p>
<h2>Presentation Time</h2>
<p><strong><em>Swap Chains and Window Surfaces</em></strong></p>
<p>We've done all of this work to render an image, now we need to present that image to a <strong>window surface</strong> from the <strong>swap chain</strong>.</p>
<p>A window surface allows you to interact with platform specific display systems.</p>
<p>A swap chain is an array of at least two presentable images. The first image is the screenbuffer, which is the image presented to the screen, and later images are backbuffers. If you don't use a backbuffer and directly send new images to the screenbuffer, image tearing (where the top portion of the screen contains the new image and the bottom portion contains the old image) will occur while the monitor is refreshing.</p>
<p>Using a screenbuffer and a single backbuffer is known as a <em>double buffer</em>. This technique prevents image tearing.</p>
<h2>Rendering a Triangle</h2>
<p>To bring it all together, in a Vulkan application:</p>
<ul> <li>We start by creating an instance, a physical device, and a logical device.</li> <li>Commands are recorded in command buffers and render passes, which are submitted to queues. The GPU goes through the queues and executes the commands in them</li> <li>To guarantee that certain commands occur after other commands finish executing, synchronization objects have to be used.</li> <li>Some commands are involved with stages in the graphics pipeline, which can either be shaders or fixed functions, and turns 3D data into a 2D image</li> <li>Finally, the window surface presents images from a swap chain to the screen</li> </ul>
<p>That's why rendering a triangle is complicated.</p>
<hr />
<p>Feel free to contact me on <a href="https://twitter.com/LiamHinzman" target="_blank" rel="noopener">Twitter</a>. Feedback and comments are appreciated :)</p>
